<script setup>
// Trang chủ => Hiển thị danh sách sản phẩm đang được bán
// => status = ACTIVE
import {reactive, onMounted} from 'vue';
import axios from 'axios';

import {useSessionStorage} from '@vueuse/core';

// Khởi tạo một session
// Trong giỏ hàng sẽ lưu danh sách các đối tượng
// Chứa id và số lượng của sản phẩm
// {"id": "abcbac", "quantity": 10}

// Quy trình thêm sản phẩm vào giỏ hàng
// - Kiểm tra sản phẩm có trong giỏ hàng hay không?
//    - Nếu có => Tăng số lượng sản phẩm lên một đơn vị
//    - Nếu không có => Thêm sản phẩm vào danh sách với số lượng 1
// - Kiểm tra số lượng sản phẩm lưu trong db có khả dụng không
//    - Nếu số lượng sản phẩm < số lượng cần thêm => Thông báo lỗi
//    - Nếu số lượng sản phẩm >= số lượng cần thêm => Cập nhật vào session
const cartSession = useSessionStorage("cart", []);

const state = reactive({
  data: []
});

const getData = async () =>{
  try{
    const responseData = await axios({
      method: 'GET',
      url: 'http://localhost:3000/products',
      params: {
        // Lệnh lookup => Json-Sever v1
        // Json-Server => v0.x (Query Params) => http://localhost:3000/products?status=ACTIVE
        "_where": JSON.stringify({
          "status": {
            "eq": "ACTIVE"
          }
        })
      }
    });

    // Array.isArray(responseData.data) => Có phải là mảng không?
    if(Array.isArray(responseData.data)){
      state.data = responseData.data;
    }
  }catch(e){
    console.error(e);
  }
}

onMounted(()=>{
  getData();
});


const addToCart = async (id) => {
  // Thêm 1 sản phẩm vào giỏ 
  // Khi thêm sản phẩm vào giỏ hàng
  // - Kiểm tra sản phẩm có được active không?
  // - Kiểm tra sản phẩm cần thêm có trong giỏ hàng hiện tại không?
  //    - Nếu có -> tăng số lượng lên 1 đv và so sánh với số lượng 
  //    hiện tại của sản phẩm có khả dụng không?
  //    - Nếu không có -> so sánh với số lượng hiện tại của sản 
  //    phẩm có khả dụng không?
  // - Thực hiện cập nhật vào mảng cart lưu ở session theo cấu trúc
  // {id: ${id}, quantity: ${quantity}}

  try{
    const resProduct = await axios({
      method: 'GET',
      url: `http://localhost:3000/products/${id}`
    });
    if(resProduct.data == null){
      alert("Sản phẩm không tồn tại");
      return;
    }
    if(resProduct.data.status != "ACTIVE"){
      alert("Sản phẩm đã ngừng bán");
      return;
    }
    let prodCart = null;
    for(let cart of cartSession.value){
      // Kiểm tra sản phẩm có trong giỏ hàng hay không?
      // Nếu tìm thấy gán giá trị cho prodCart
      // nếu tìm không thấy thì duyệt hết mảng
      if(cart.id == id){
        prodCart = cart;
        break;
      }
    }
    let quantity = 0;
    // Không có trong giỏ hàng
    if(prodCart == null){
      quantity = 1
    }else{
      quantity = prodCart.quantity + 1;
    }
    // Số lượng muốn thêm vào giỏ hàng lớn hơn số lượng ở kho
    if(quantity > resProduct.data.quantity){
      alert("Số lượng sản phẩm không đủ");
      return;
    }

    // Nếu sản phẩm có trong giỏ hàng thì cập nhật số lương
    if(prodCart != null){
      cartSession.value = cartSession.value.map(item=>{
        return item.id == id ? {id: id, quantity: quantity} : item
      });
    }else{
      // Sản phẩm không có trong giỏ hàng
      cartSession.value = [
        ...cartSession.value,
        {id: id, quantity: quantity}
      ]
    }
  }catch(e){
    console.error(e);
    alert("Có lỗi khi thêm sản phẩm vào giỏ hàng.");
  }
}
</script>

<template>
  <div class="container row d-wrap gap-3">
    <div v-for="item in state.data" 
      :key="item.id" 
      class="card" 
      style="width: 18rem;">
      <img :src="item.image" class="card-img-top" alt="...">
      <div class="card-body">
        <h5 class="card-title">{{ item.title }}</h5>
        <p class="card-text text-danger">Giá bán: {{ item.price }}</p>
        <button @click="addToCart(item.id)" class="btn btn-primary">Thêm vào giỏ hàng</button>
      </div>
    </div>
  </div>

</template>

<style scoped></style>
