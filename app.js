// Lấy các phần tử HTML theo id
const inputA = document.getElementById("soA");
const inputB = document.getElementById("soB");
const btnCong = document.getElementById("btnCong");
const ketQua = document.getElementById("ketQua");

// Khi bấm nút Cộng thì tính tổng và hiển thị
btnCong.addEventListener("click", () => {
  const a = Number(inputA.value);
  const b = Number(inputB.value);

  if (inputA.value === "" || inputB.value === "") {
    ketQua.textContent = "Kết quả: hãy nhập đủ 2 số";
    return;
  }

  const tong = a + b;
  ketQua.textContent = `Kết quả: ${tong}`;
});
