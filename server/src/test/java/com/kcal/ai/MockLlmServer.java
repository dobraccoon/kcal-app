package com.kcal.ai;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Function;

/**
 * Minimal mock of an OpenAI-compatible /chat/completions endpoint on the
 * JDK built-in HTTP server. Records request bodies; responses are scripted
 * per call index. Regular tests never touch the paid API.
 */
class MockLlmServer implements AutoCloseable {

    record ScriptedResponse(int status, String body, Map<String, String> headers, long delayMs) {
        static ScriptedResponse ok(String body) {
            return new ScriptedResponse(200, body, Map.of(), 0);
        }

        static ScriptedResponse error(int status, String body) {
            return new ScriptedResponse(status, body, Map.of(), 0);
        }
    }

    private final HttpServer server;
    private final List<String> requestBodies = new ArrayList<>();
    private final List<String> authHeaders = new ArrayList<>();
    private final AtomicInteger calls = new AtomicInteger();
    private volatile Function<Integer, ScriptedResponse> script;

    MockLlmServer() throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/api/v1/chat/completions", this::handle);
        server.start();
    }

    void respondWith(ScriptedResponse... responses) {
        script = i -> responses[Math.min(i, responses.length - 1)];
    }

    void respondWith(Function<Integer, ScriptedResponse> fn) {
        script = fn;
    }

    private void handle(HttpExchange exchange) throws IOException {
        String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        synchronized (this) {
            requestBodies.add(body);
            authHeaders.add(exchange.getRequestHeaders().getFirst("Authorization"));
        }
        ScriptedResponse response = script.apply(calls.getAndIncrement());
        if (response.delayMs() > 0) {
            try {
                Thread.sleep(response.delayMs());
            } catch (InterruptedException ignored) {}
        }
        exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        response.headers().forEach((k, v) -> exchange.getResponseHeaders().set(k, v));
        byte[] bytes = response.body().getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(response.status(), bytes.length);
        exchange.getResponseBody().write(bytes);
        exchange.close();
    }

    String baseUrl() {
        return "http://127.0.0.1:" + server.getAddress().getPort() + "/api/v1";
    }

    int callCount() {
        return calls.get();
    }

    synchronized List<String> requestBodies() {
        return new ArrayList<>(requestBodies);
    }

    synchronized List<String> authHeaders() {
        return new ArrayList<>(authHeaders);
    }

    @Override
    public void close() {
        server.stop(0);
    }
}
