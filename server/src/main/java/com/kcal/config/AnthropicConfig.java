package com.kcal.config;

import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.core.http.ProxyAuthenticator;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.net.InetSocketAddress;
import java.net.Proxy;
import java.time.Duration;

@Configuration
public class AnthropicConfig {

    @Value("${app.ai.anthropic.api-key}")
    private String apiKey;

    @Value("${app.ai.anthropic.proxy.enabled:false}")
    private boolean proxyEnabled;

    @Value("${app.ai.anthropic.proxy.host:}")
    private String proxyHost;

    @Value("${app.ai.anthropic.proxy.port:0}")
    private int proxyPort;

    @Value("${app.ai.anthropic.proxy.user:}")
    private String proxyUser;

    @Value("${app.ai.anthropic.proxy.password:}")
    private String proxyPassword;

    @Bean
    public AnthropicClient anthropicClient() {
        var builder = AnthropicOkHttpClient.builder()
                .apiKey(apiKey)
                .maxRetries(3)
                .timeout(Duration.ofSeconds(60));

        if (proxyEnabled) {
            builder.proxy(new Proxy(Proxy.Type.HTTP,
                    new InetSocketAddress(proxyHost, proxyPort)));
            builder.proxyAuthenticator(
                    ProxyAuthenticator.basic(proxyUser, proxyPassword));
        }

        return builder.build();
    }
}
