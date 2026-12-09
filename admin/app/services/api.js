const BASE_URL = "https://6b16a33d4dc1db2e1e17a3c9.mockapi.io/api/Products";

class Api {
  getListProductAPI() {
    return axios({ url: BASE_URL, method: "GET" });
  }

  getProductByIdAPI(id) {
    return axios({ url: `${BASE_URL}/${id}`, method: "GET" });
  }

  addProductAPI(product) {
    return axios({ url: BASE_URL, method: "POST", data: product });
  }

  updateProductAPI(product) {
    return axios({ url: `${BASE_URL}/${product.id}`, method: "PUT", data: product });
  }

  deleteProductAPI(id) {
    return axios({ url: `${BASE_URL}/${id}`, method: "DELETE" });
  }
}

export default Api;
