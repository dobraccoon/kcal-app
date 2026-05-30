package com.kcal.config;

public final class LocaleHolder {

    private static final ThreadLocal<String> LANG = ThreadLocal.withInitial(() -> "en");

    private LocaleHolder() {}

    public static String get() { return LANG.get(); }

    public static void set(String lang) { LANG.set(lang); }

    public static void clear() { LANG.remove(); }
}
