<script setup>
import {reactive, onMounted, onUpdated} from 'vue';
import axios from 'axios';
import {useSessionStorage} from '@vueuse/core';

const cartSession = useSessionStorage("cart", []);

const state = reactive({
  cart: []
})

const getProdInCart = async () =>{
  try{
    let products = [];
    // Duyệt qua tất cả phần tử ở session để lấy từng sản phẩm theo id đã lưu
    // Khi hiển thị sản phẩm ở giỏ hàng đã thêm
    // - Sản phẩm đã thêm trước đó đủ số lượng nhưng đến khi xem giỏ hàng sản phẩm đã bị user khác mua
    //    => Số lượng trong kho không còn đủ
    // - Sản phẩm đã thêm trước đó trạng thái đang active nhưng khi xem sản phẩm ở giỏ hàng thì admin đã
    //    cập nhật trạng thái mới => Sản phẩm không còn được kinh doanh nữa

    for(let cart of cartSession.value){
      const responseData = await axios({
        method: 'GET',
        url: `http://localhost:3000/products/${cart.id}`
      });

      if(responseData.data != null){
        products = [
          ...products,
          {
            ...responseData.data,
            quantityCart: cart.quantity
          }
        ]
      }
    }

    state.cart = products;
  }catch(e){
    console.error(e);
  }
}

onMounted(()=>{
  getProdInCart();
});

// Event này sẽ được kích hoạt khi state thay đổi
onUpdated(()=>{
  // Dùng để cập nhật lại session khi user thay đổi số lượng sản phẩm
  console.log("update");
  if(state.cart.length > 0){
    let sessionNew = [];
    for(let cart of state.cart){
      sessionNew = [
        ...sessionNew,
        {id: cart.id, quantity: Number(cart.quantityCart)}
      ]
    }

    cartSession.value = sessionNew;
  }
});
</script>

<template>
  <div class="container">
        <h1 class="mt-3 mb-3">Danh sách sản phẩm trong giỏ hàng</h1>
        <table class="table">
            <thead>
                <tr>
                    <th scope="col">STT</th>
                    <th scope="col">Thông tin sản phẩm</th>
                    <th scope="col">Số lượng</th>
                    <th scope="col">Tổng giá</th>
                    <th scope="col"></th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(item, index) in state.cart" :key="item.id">
                    <th scope="row">{{ index + 1 }}</th>
                    <td>
                      <h4>{{ item.title }}</h4>
                      <p>Giá bán: {{ item.price }}</p>
                      <small v-if="item.quantity < item.quantityCart" class="text-warning">
                         Sản phẩm trong kho không đủ hàng số lượng còn lại ({{ item.quantity }})
                      </small>
                      <small v-if="item.status != 'ACTIVE'" class="text-warning">
                         Sản phẩm ngừng kinh doanh
                      </small>
                    </td>
                    <td>
                      <input v-model="item.quantityCart" type="email" class="form-control">
                    </td>
                    <td>
                      <p class="text-danger">{{ item.quantityCart * item.price }}</p>
                    </td>
                    <td>
                    </td>
                </tr>
            </tbody>
            </table>
    </div>
</template>

<style scoped></style>
