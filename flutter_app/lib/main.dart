import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:go_router/go_router.dart';
import 'providers/auth_provider.dart';
import 'screens/login_screen.dart';
import 'screens/signup_screen.dart';
import 'screens/dashboard_screen.dart';
import 'screens/students_screen.dart';
import 'screens/teachers_screen.dart';
import 'screens/placeholder_screen.dart';

void main() {
  runApp(const SboaschoolApp());
}

class SboaschoolApp extends StatelessWidget {
  const SboaschoolApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => AuthProvider()..init(),
      child: MaterialApp.router(
        title: 'SBOA School',
        theme: ThemeData(
          colorScheme: ColorScheme.fromSeed(seedColor: Colors.indigo),
          useMaterial3: true,
        ),
        routerConfig: _router,
      ),
    );
  }
}

final _router = GoRouter(
  initialLocation: '/',
  redirect: (context, state) {
    final auth = context.read<AuthProvider>();
    if (auth.loading) return null;
    final isAuth = auth.isAuthenticated;
    final isLogin = state.matchedLocation == '/login';
    final isSignup = state.matchedLocation == SignupScreen.path;
    if (!isAuth && !isLogin && !isSignup) return '/login';
    if (isAuth && (isLogin || isSignup)) return '/';
    return null;
  },
  routes: [
    GoRoute(path: '/login', builder: (_, __) => const LoginScreen()),
    GoRoute(path: SignupScreen.path, builder: (_, __) => const SignupScreen()),
    GoRoute(
      path: '/',
      builder: (_, __) => const DashboardScreen(),
      routes: [
        GoRoute(
          path: 'students',
          builder: (_, __) => const StudentsScreen(),
        ),
        GoRoute(
          path: 'teachers',
          builder: (_, __) => const TeachersScreen(),
        ),
        GoRoute(
          path: 'attendance',
          builder: (_, __) => const Scaffold(
            body: Center(child: Text('Attendance — Coming in Phase 3')),
          ),
        ),
        GoRoute(
          path: 'fees',
          builder: (_, __) => const PlaceholderScreen(
            title: 'Fees',
            subtitle: 'Fee management & invoices',
          ),
        ),
        GoRoute(
          path: 'classes',
          builder: (_, __) => const PlaceholderScreen(
            title: 'Classes',
            subtitle: 'Class & section management',
          ),
        ),
        GoRoute(
          path: 'subjects',
          builder: (_, __) => const PlaceholderScreen(
            title: 'Subjects',
            subtitle: 'Subject management',
          ),
        ),
        GoRoute(
          path: 'timetable',
          builder: (_, __) => const PlaceholderScreen(
            title: 'Timetable',
            subtitle: 'Weekly schedule by class',
          ),
        ),
        GoRoute(
          path: 'grades',
          builder: (_, __) => const PlaceholderScreen(
            title: 'Grades',
            subtitle: 'Upload grades & report cards',
          ),
        ),
        GoRoute(
          path: 'assignments',
          builder: (_, __) => const PlaceholderScreen(
            title: 'Assignments',
            subtitle: 'Assignments & submissions',
          ),
        ),
        GoRoute(
          path: 'notifications',
          builder: (_, __) => const PlaceholderScreen(
            title: 'Notifications',
            subtitle: 'Alerts & announcements',
          ),
        ),
        GoRoute(
          path: 'messages',
          builder: (_, __) => const PlaceholderScreen(
            title: 'Messages',
            subtitle: 'Parent–teacher messaging',
          ),
        ),
      ],
    ),
  ],
);
