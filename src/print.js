const printBtn = document.querySelector("#print-plan");
export function initPrint() {
  document.querySelectorAll(".day").forEach((day) => {
    day.classList.remove("hidden");
  });

  window.print();
}
printBtn.addEventListener("click", initPrint);
