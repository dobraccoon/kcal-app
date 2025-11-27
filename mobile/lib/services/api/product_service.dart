import '../api/api_client.dart';
import '../../config/api_config.dart';
import '../../models/product.dart';

class ProductService {
  final ApiClient _apiClient = ApiClient();

  Future<List<Product>> getAll() async {
    try {
      final response = await _apiClient.get(ApiConfig.products);
      final List<dynamic> data = response.data as List<dynamic>;
      return data.map((json) => Product.fromJson(json as Map<String, dynamic>)).toList();
    } catch (e) {
      rethrow;
    }
  }

  Future<Product> getById(String id) async {
    try {
      final response = await _apiClient.get('${ApiConfig.products}/$id');
      return Product.fromJson(response.data as Map<String, dynamic>);
    } catch (e) {
      rethrow;
    }
  }

  Future<List<Product>> search(String name) async {
    try {
      final encodedName = Uri.encodeComponent(name);
      final response = await _apiClient.get('${ApiConfig.productsSearch}/$encodedName');
      final List<dynamic> data = response.data as List<dynamic>;
      return data.map((json) => Product.fromJson(json as Map<String, dynamic>)).toList();
    } catch (e) {
      rethrow;
    }
  }

  Future<Product> create(Product product) async {
    try {
      // ProductRequestDto не содержит id
      final requestData = product.toJson();
      final response = await _apiClient.post(
        ApiConfig.products,
        data: requestData,
      );
      return Product.fromJson(response.data as Map<String, dynamic>);
    } catch (e) {
      rethrow;
    }
  }

  Future<Product> update(String id, Product product) async {
    try {
      final response = await _apiClient.put(
        '${ApiConfig.products}/$id',
        data: product.toJson(),
      );
      return Product.fromJson(response.data as Map<String, dynamic>);
    } catch (e) {
      rethrow;
    }
  }

  Future<void> delete(String id) async {
    try {
      await _apiClient.delete('${ApiConfig.products}/$id');
    } catch (e) {
      rethrow;
    }
  }
}

