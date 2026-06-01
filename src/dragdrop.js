export function dragStartHandler(event) {
  event.dataTransfer.setData("elementId", event.target.id);
}

export function dragHandler() {
  const nothing = document.querySelector("#nothing");
  if (nothing) nothing.className = "block";
}

export function dragEndHandler() {
  const nothing = document.querySelector("#nothing");
  if (nothing) nothing.className = "hidden";
}

export function dragOver(event) {
  event.preventDefault();
}

export function onDrop(event) {
  event.preventDefault();

  const elementId = event.dataTransfer.getData("elementId");

  const original = document.getElementById(elementId);
  if (!original) return;

  const clone = original.cloneNode(true);

  clone.id = elementId + "_clone_" + Date.now();
  clone.setAttribute("draggable", true);

  clone.addEventListener("dragstart", dragStartHandler);

  clone.addEventListener("dblclick", function () {
    this.remove();
  });

  event.currentTarget.appendChild(clone);
}
