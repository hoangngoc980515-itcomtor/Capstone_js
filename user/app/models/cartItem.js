/**
 * Đối tượng dành riêng cho giỏ hàng
 * - product: thông tin sản phẩm (id, name, price, img)
 * - quantity: số lượng
 */
class CartItem {
  constructor(product, quantity) {
    this.product = {
      id: product.id,
      name: product.name,
      price: product.price,
      img: product.img,
    };
    this.quantity = quantity;
  }
}

export default CartItem;
