package com.kcal.ai;

import com.drew.imaging.ImageMetadataReader;
import com.drew.metadata.Metadata;
import com.drew.metadata.exif.ExifIFD0Directory;
import com.kcal.config.LlmProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.MemoryCacheImageOutputStream;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.geom.AffineTransform;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.util.Base64;
import java.util.Set;

/**
 * Prepares user photos for the LLM: applies EXIF orientation, downsizes the
 * long side (never upscales), re-encodes as JPEG — which also strips EXIF and
 * GPS metadata — and returns Base64 ready for an image_url data URI.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ImagePreprocessor {

    public static class InvalidImageException extends RuntimeException {
        public InvalidImageException(String message) {
            super(message);
        }
    }

    private static final Set<String> SUPPORTED_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp");
    private static final long MAX_FILE_BYTES = 10L * 1024 * 1024;

    private final LlmProperties props;

    /**
     * @param highDetail use the larger label resolution (fine-print nutrition labels)
     */
    public LlmClient.ImageInput prepare(byte[] bytes, String contentType, boolean highDetail) {
        if (bytes == null || bytes.length == 0) {
            throw new InvalidImageException("Empty image file");
        }
        if (bytes.length > MAX_FILE_BYTES) {
            throw new InvalidImageException("Image file too large (max 10 MB)");
        }
        String normalizedType = contentType == null ? "" : contentType.toLowerCase();
        if (!SUPPORTED_TYPES.contains(normalizedType)) {
            throw new InvalidImageException("Unsupported image type (JPEG, PNG, GIF or WebP expected)");
        }

        BufferedImage image;
        try {
            image = ImageIO.read(new ByteArrayInputStream(bytes));
        } catch (Exception e) {
            image = null;
        }
        if (image == null) {
            throw new InvalidImageException("Cannot decode image");
        }

        image = applyExifOrientation(image, readExifOrientation(bytes));
        int maxDimension = highDetail ? props.getImageLabelMaxDimension() : props.getImageMaxDimension();
        image = downscale(image, maxDimension);

        byte[] jpeg = encodeJpeg(image, props.getImageJpegQuality());
        return new LlmClient.ImageInput(Base64.getEncoder().encodeToString(jpeg), "image/jpeg");
    }

    // ─── EXIF orientation ──────────────────────────────────────

    private static int readExifOrientation(byte[] bytes) {
        try {
            Metadata metadata = ImageMetadataReader.readMetadata(new ByteArrayInputStream(bytes));
            ExifIFD0Directory dir = metadata.getFirstDirectoryOfType(ExifIFD0Directory.class);
            if (dir != null && dir.containsTag(ExifIFD0Directory.TAG_ORIENTATION)) {
                return dir.getInt(ExifIFD0Directory.TAG_ORIENTATION);
            }
        } catch (Exception ignored) {
            // no metadata — nothing to correct
        }
        return 1;
    }

    private static BufferedImage applyExifOrientation(BufferedImage image, int orientation) {
        if (orientation <= 1 || orientation > 8) return image;

        int w = image.getWidth();
        int h = image.getHeight();
        boolean swapsAxes = orientation >= 5;
        AffineTransform tx = new AffineTransform();
        switch (orientation) {
            case 2 -> { tx.scale(-1, 1); tx.translate(-w, 0); }
            case 3 -> { tx.translate(w, h); tx.rotate(Math.PI); }
            case 4 -> { tx.scale(1, -1); tx.translate(0, -h); }
            case 5 -> { tx.rotate(-Math.PI / 2); tx.scale(-1, 1); }
            case 6 -> { tx.translate(h, 0); tx.rotate(Math.PI / 2); }
            case 7 -> { tx.scale(-1, 1); tx.translate(-h, 0); tx.translate(0, w); tx.rotate(3 * Math.PI / 2); }
            default -> { tx.translate(0, w); tx.rotate(3 * Math.PI / 2); } // 8
        }

        int outW = swapsAxes ? h : w;
        int outH = swapsAxes ? w : h;
        BufferedImage out = new BufferedImage(outW, outH, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = out.createGraphics();
        g.setColor(Color.WHITE);
        g.fillRect(0, 0, outW, outH);
        g.drawImage(image, tx, null);
        g.dispose();
        return out;
    }

    // ─── Resize + encode ───────────────────────────────────────

    private static BufferedImage downscale(BufferedImage image, int maxDimension) {
        int w = image.getWidth();
        int h = image.getHeight();
        int longSide = Math.max(w, h);
        boolean needsRgb = image.getType() != BufferedImage.TYPE_INT_RGB;
        if (longSide <= maxDimension && !needsRgb) {
            return image; // never upscale
        }

        double ratio = longSide <= maxDimension ? 1.0 : (double) maxDimension / longSide;
        int outW = Math.max(1, (int) Math.round(w * ratio));
        int outH = Math.max(1, (int) Math.round(h * ratio));

        BufferedImage out = new BufferedImage(outW, outH, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = out.createGraphics();
        g.setColor(Color.WHITE); // transparent PNG/WebP → white background for JPEG
        g.fillRect(0, 0, outW, outH);
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BILINEAR);
        g.drawImage(image, 0, 0, outW, outH, null);
        g.dispose();
        return out;
    }

    private static byte[] encodeJpeg(BufferedImage image, int qualityPercent) {
        try {
            ImageWriter writer = ImageIO.getImageWritersByFormatName("jpeg").next();
            ImageWriteParam param = writer.getDefaultWriteParam();
            param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
            param.setCompressionQuality(Math.min(100, Math.max(1, qualityPercent)) / 100f);

            var out = new ByteArrayOutputStream();
            try (var imageOut = new MemoryCacheImageOutputStream(out)) {
                writer.setOutput(imageOut);
                // fresh encode, no source metadata — EXIF/GPS are dropped
                writer.write(null, new IIOImage(image, null, null), param);
            } finally {
                writer.dispose();
            }
            return out.toByteArray();
        } catch (Exception e) {
            throw new InvalidImageException("Failed to encode image as JPEG");
        }
    }
}
