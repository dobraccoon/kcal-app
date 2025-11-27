class User {
  final String id; // UUID из backend
  final String username;
  final String? email; // Может отсутствовать в ответе auth
  final String? token;

  User({
    required this.id,
    required this.username,
    this.email,
    this.token,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    // Backend возвращает userId (UUID как строка), а не id
    final userId = json['userId'] ?? json['id'];
    
    if (userId == null) {
      throw FormatException('User ID is required but was null');
    }
    
    final username = json['username'];
    if (username == null || username.toString().isEmpty) {
      throw FormatException('Username is required but was null or empty');
    }
    
    return User(
      id: userId.toString(),
      username: username.toString(),
      email: json['email']?.toString(),
      token: json['token']?.toString(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'userId': id,
      'username': username,
      if (email != null) 'email': email,
      if (token != null) 'token': token,
    };
  }
}

