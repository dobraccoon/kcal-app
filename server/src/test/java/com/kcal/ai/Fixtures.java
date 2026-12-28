package com.kcal.ai;

/**
 * Real response structures from the CloudCompute integration task,
 * used as fixtures for the mocked HTTP API.
 */
final class Fixtures {

    private Fixtures() {}

    /** Actual API response shape: text request, гречка, ESTIMATED. */
    static final String TEXT_RESPONSE = """
            {
              "choices": [
                {
                  "finish_reason": "stop",
                  "message": {
                    "role": "assistant",
                    "content": "{\\"calories\\":110,\\"carbs\\":21,\\"fat\\":1,\\"name\\":\\"Гречневая крупа вареная\\",\\"protein\\":3,\\"source\\":\\"ESTIMATED\\",\\"requiresClarification\\":false,\\"clarificationQuestion\\":null}",
                    "refusal": null,
                    "reasoning": null
                  }
                }
              ],
              "usage": {
                "prompt_tokens": 170,
                "completion_tokens": 40,
                "total_tokens": 210
              }
            }
            """;

    /** Actual API response shape: image request (usage from the real test run). */
    static final String IMAGE_RESPONSE = """
            {
              "choices": [
                {
                  "finish_reason": "stop",
                  "message": {
                    "role": "assistant",
                    "content": "{\\"calories\\":110,\\"carbs\\":21,\\"fat\\":1,\\"name\\":\\"Гречневая крупа вареная\\",\\"protein\\":3,\\"source\\":\\"ESTIMATED\\",\\"requiresClarification\\":false,\\"clarificationQuestion\\":null}",
                    "refusal": null,
                    "reasoning": null
                  }
                }
              ],
              "usage": {
                "prompt_tokens": 539,
                "completion_tokens": 40,
                "total_tokens": 579
              }
            }
            """;

    static String withContent(String innerJsonEscaped) {
        return """
                {
                  "choices": [
                    {
                      "finish_reason": "stop",
                      "message": {
                        "role": "assistant",
                        "content": "%s",
                        "refusal": null,
                        "reasoning": null
                      }
                    }
                  ],
                  "usage": {"prompt_tokens": 170, "completion_tokens": 40, "total_tokens": 210}
                }
                """.formatted(innerJsonEscaped);
    }

    static final String LABEL_CONTENT = "{\\\"calories\\\":64,\\\"carbs\\\":2.8,\\\"fat\\\":2,\\\"name\\\":\\\"Йогурт греческий 2%\\\",\\\"protein\\\":8.7,\\\"source\\\":\\\"LABEL\\\",\\\"requiresClarification\\\":false,\\\"clarificationQuestion\\\":null}";

    static final String UNKNOWN_CONTENT = "{\\\"calories\\\":null,\\\"carbs\\\":null,\\\"fat\\\":null,\\\"name\\\":\\\"\\\",\\\"protein\\\":null,\\\"source\\\":\\\"UNKNOWN\\\",\\\"requiresClarification\\\":false,\\\"clarificationQuestion\\\":null}";

    static final String NULLABLE_CONTENT = "{\\\"calories\\\":52,\\\"carbs\\\":null,\\\"fat\\\":null,\\\"name\\\":\\\"Яблоко\\\",\\\"protein\\\":null,\\\"source\\\":\\\"LABEL\\\",\\\"requiresClarification\\\":true,\\\"clarificationQuestion\\\":\\\"БЖУ на этикетке не читается, уточните значения\\\"}";

    static final String CLARIFICATION_CONTENT = "{\\\"calories\\\":null,\\\"carbs\\\":null,\\\"fat\\\":null,\\\"name\\\":\\\"Творог\\\",\\\"protein\\\":null,\\\"source\\\":\\\"ESTIMATED\\\",\\\"requiresClarification\\\":true,\\\"clarificationQuestion\\\":\\\"Какая жирность творога?\\\"}";

    static final String FINISH_LENGTH_RESPONSE = """
            {
              "choices": [
                {
                  "finish_reason": "length",
                  "message": {"role": "assistant", "content": "{\\"name\\":\\"Гре", "refusal": null}
                }
              ],
              "usage": {"prompt_tokens": 170, "completion_tokens": 300, "total_tokens": 470}
            }
            """;

    static final String REFUSAL_RESPONSE = """
            {
              "choices": [
                {
                  "finish_reason": "stop",
                  "message": {"role": "assistant", "content": null, "refusal": "I cannot help with that."}
                }
              ],
              "usage": {"prompt_tokens": 170, "completion_tokens": 10, "total_tokens": 180}
            }
            """;

    static final String EMPTY_CHOICES_RESPONSE = """
            {"choices": [], "usage": {"prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0}}
            """;

    static final String INVALID_INNER_JSON_RESPONSE = """
            {
              "choices": [
                {
                  "finish_reason": "stop",
                  "message": {"role": "assistant", "content": "это не JSON", "refusal": null}
                }
              ],
              "usage": {"prompt_tokens": 170, "completion_tokens": 5, "total_tokens": 175}
            }
            """;
}
