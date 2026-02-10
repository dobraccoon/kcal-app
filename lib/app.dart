import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'screens/main_navigator.dart';
import 'utils/constants.dart';

class KCalApp extends StatelessWidget {
  const KCalApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'KCal App',
      debugShowCheckedModeBanner: false,
      locale: const Locale('ru', 'RU'),
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      supportedLocales: const [
        Locale('ru', 'RU'),
        Locale('en', 'US'),
      ],
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: Color(AppConstants.primaryColor),
          primary: Color(AppConstants.primaryColor),
          secondary: Color(AppConstants.secondaryColor),
        ),
        scaffoldBackgroundColor: Color(AppConstants.backgroundColor),
        useMaterial3: true,
      ),
      home: const MainNavigator(),
    );
  }
}

