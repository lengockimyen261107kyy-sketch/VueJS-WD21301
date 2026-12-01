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


const addToCart = (id) => {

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
