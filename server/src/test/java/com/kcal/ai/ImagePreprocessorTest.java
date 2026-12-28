package com.kcal.ai;

import com.drew.imaging.ImageMetadataReader;
import com.drew.metadata.Metadata;
import com.drew.metadata.exif.ExifIFD0Directory;
import com.drew.metadata.exif.GpsDirectory;
import com.kcal.config.LlmProperties;
import org.junit.jupiter.api.Test;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.util.Base64;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class ImagePreprocessorTest {

    private final ImagePreprocessor preprocessor = new ImagePreprocessor(new LlmProperties());

    private static byte[] jpegOf(int width, int height) throws Exception {
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = image.createGraphics();
        g.setColor(Color.ORANGE);
        g.fillRect(0, 0, width, height);
        g.dispose();
        var out = new ByteArrayOutputStream();
        ImageIO.write(image, "jpeg", out);
        return out.toByteArray();
    }

    private static byte[] pngOf(int width, int height) throws Exception {
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_INT_ARGB);
        var out = new ByteArrayOutputStream();
        ImageIO.write(image, "png", out);
        return out.toByteArray();
    }

    /** Inserts a minimal EXIF APP1 segment (orientation tag) right after SOI. */
    private static byte[] withExifOrientation(byte[] jpeg, int orientation) {
        byte[] tiff = {
                'I', 'I', 42, 0,            // little-endian TIFF header
                8, 0, 0, 0,                 // offset to IFD0
                1, 0,                       // one IFD entry
                0x12, 0x01, 3, 0,           // tag 0x0112 (orientation), type SHORT
                1, 0, 0, 0,                 // count 1
                (byte) orientation, 0, 0, 0,
                0, 0, 0, 0                  // no next IFD
        };
        byte[] exifHeader = {'E', 'x', 'i', 'f', 0, 0};
        int segmentLength = 2 + exifHeader.length + tiff.length;
        var out = new ByteArrayOutputStream();
        out.write(0xFF); out.write(0xD8);   // SOI
        out.write(0xFF); out.write(0xE1);   // APP1
        out.write((segmentLength >> 8) & 0xFF);
        out.write(segmentLength & 0xFF);
        out.writeBytes(exifHeader);
        out.writeBytes(tiff);
        out.writeBytes(java.util.Arrays.copyOfRange(jpeg, 2, jpeg.length));
        return out.toByteArray();
    }

    private static BufferedImage decode(LlmClient.ImageInput input) throws Exception {
        return ImageIO.read(new ByteArrayInputStream(Base64.getDecoder().decode(input.base64())));
    }

    @Test
    void downsizesLongSideTo1024PreservingAspectRatio() throws Exception {
        var result = preprocessor.prepare(jpegOf(2048, 1024), "image/jpeg", false);
        BufferedImage out = decode(result);
        assertThat(out.getWidth()).isEqualTo(1024);
        assertThat(out.getHeight()).isEqualTo(512);
        assertThat(result.mediaType()).isEqualTo("image/jpeg");
    }

    @Test
    void neverUpscalesSmallImages() throws Exception {
        var result = preprocessor.prepare(jpegOf(300, 200), "image/jpeg", false);
        BufferedImage out = decode(result);
        assertThat(out.getWidth()).isEqualTo(300);
        assertThat(out.getHeight()).isEqualTo(200);
    }

    @Test
    void highDetailUsesLabelDimension() throws Exception {
        var result = preprocessor.prepare(jpegOf(4000, 2000), "image/jpeg", true);
        BufferedImage out = decode(result);
        assertThat(out.getWidth()).isEqualTo(1536);
        assertThat(out.getHeight()).isEqualTo(768);
    }

    @Test
    void convertsPngWithAlphaToJpeg() throws Exception {
        var result = preprocessor.prepare(pngOf(1500, 900), "image/png", false);
        BufferedImage out = decode(result);
        assertThat(out.getWidth()).isEqualTo(1024);
        assertThat(result.mediaType()).isEqualTo("image/jpeg");
    }

    @Test
    void appliesExifOrientationSwappingAxes() throws Exception {
        byte[] rotated = withExifOrientation(jpegOf(400, 200), 6); // 90° CW
        var result = preprocessor.prepare(rotated, "image/jpeg", false);
        BufferedImage out = decode(result);
        assertThat(out.getWidth()).isEqualTo(200);
        assertThat(out.getHeight()).isEqualTo(400);
    }

    @Test
    void stripsExifAndGpsMetadata() throws Exception {
        byte[] withExif = withExifOrientation(jpegOf(400, 200), 6);
        var result = preprocessor.prepare(withExif, "image/jpeg", false);
        byte[] outBytes = Base64.getDecoder().decode(result.base64());

        Metadata metadata = ImageMetadataReader.readMetadata(new ByteArrayInputStream(outBytes));
        ExifIFD0Directory exif = metadata.getFirstDirectoryOfType(ExifIFD0Directory.class);
        assertThat(exif == null || !exif.containsTag(ExifIFD0Directory.TAG_ORIENTATION)).isTrue();
        assertThat(metadata.getFirstDirectoryOfType(GpsDirectory.class)).isNull();
    }

    @Test
    void rejectsUnsupportedContentType() throws Exception {
        byte[] bytes = jpegOf(10, 10);
        assertThatThrownBy(() -> preprocessor.prepare(bytes, "application/pdf", false))
                .isInstanceOf(ImagePreprocessor.InvalidImageException.class);
    }

    @Test
    void rejectsUndecodableBytes() {
        byte[] garbage = {1, 2, 3, 4, 5};
        assertThatThrownBy(() -> preprocessor.prepare(garbage, "image/jpeg", false))
                .isInstanceOf(ImagePreprocessor.InvalidImageException.class)
                .hasMessageContaining("decode");
    }

    @Test
    void rejectsEmptyFile() {
        assertThatThrownBy(() -> preprocessor.prepare(new byte[0], "image/jpeg", false))
                .isInstanceOf(ImagePreprocessor.InvalidImageException.class)
                .hasMessageContaining("Empty");
    }
}
