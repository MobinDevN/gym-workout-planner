import {
  savePlanData,
  renderSavedPlans,
  deletePlan,
  printPlan,
  athleteSearch,
} from "./storage.js";

import {
  dragEndHandler,
  onDrop,
  dragOver,
  dragHandler,
  dragStartHandler,
} from "./dragdrop.js";

import { initPrint } from "./print.js";

const MuscleGroups = [
  { id: "chest", name: "سینه" },
  { id: "arms", name: "بازو" },
  { id: "legs", name: "پا" },
  { id: "shoulders", name: "شانه" },
  { id: "back", name: "پشت" },
  { id: "abs", name: "شکم" },
];

// حرکات گروه‌بندی‌شده
const Exercises = [
  // 🟢 سینه
  {
    id: "bench_press_barbell",
    name: "پرس سینه با هالتر",
    muscleGroupId: "chest",
  },
  {
    id: "bench_press_dumbbell",
    name: "پرس سینه با دمبل",
    muscleGroupId: "chest",
  },
  { id: "incline_bench_press", name: "پرس بالا سینه", muscleGroupId: "chest" },
  { id: "chest_fly_machine", name: "قفسه با دستگاه", muscleGroupId: "chest" },
  { id: "push_up", name: "شنا سوئدی", muscleGroupId: "chest" },

  // 🔵 بازو
  {
    id: "biceps_curl_dumbbell",
    name: "جلوبازو با دمبل",
    muscleGroupId: "arms",
  },
  {
    id: "biceps_curl_barbell",
    name: "جلوبازو با هالتر",
    muscleGroupId: "arms",
  },
  { id: "hammer_curl", name: "جلوبازو چکشی", muscleGroupId: "arms" },
  { id: "triceps_pushdown", name: "پشت بازو سیم‌کش", muscleGroupId: "arms" },
  { id: "triceps_dips", name: "پشت بازو دیپ", muscleGroupId: "arms" },

  // 🟠 پا
  { id: "squat_barbell", name: "اسکوات با هالتر", muscleGroupId: "legs" },
  { id: "leg_press", name: "پرس پا", muscleGroupId: "legs" },
  { id: "lunge", name: "لانچ", muscleGroupId: "legs" },
  { id: "leg_extension", name: "جلوی ران دستگاه", muscleGroupId: "legs" },
  { id: "leg_curl", name: "پشت ران دستگاه", muscleGroupId: "legs" },
  { id: "calf_raise", name: "ساق پا ایستاده", muscleGroupId: "legs" },

  // 🟣 شانه
  {
    id: "shoulder_press_dumbbell",
    name: "پرس سرشانه با دمبل",
    muscleGroupId: "shoulders",
  },
  {
    id: "shoulder_press_barbell",
    name: "پرس سرشانه با هالتر",
    muscleGroupId: "shoulders",
  },
  {
    id: "lateral_raise",
    name: "بالا بردن جانبـی بازو",
    muscleGroupId: "shoulders",
  },
  {
    id: "front_raise",
    name: "بالا بردن جلوی بازو",
    muscleGroupId: "shoulders",
  },
  { id: "reverse_fly", name: "قفسه معکوس", muscleGroupId: "shoulders" },

  // 🔴 پشت
  { id: "lat_pulldown", name: "لت سیم‌کش", muscleGroupId: "back" },
  { id: "barbell_row", name: "قایقی با هالتر", muscleGroupId: "back" },
  { id: "one_arm_row", name: "قایقی تک‌دست دمبل", muscleGroupId: "back" },
  { id: "deadlift", name: "ددلیفت", muscleGroupId: "back" },
  { id: "pull_up", name: "بارفیکس", muscleGroupId: "back" },

  // 🟡 شکم
  { id: "crunch", name: "کرانچ", muscleGroupId: "abs" },
  { id: "leg_raise", name: "بالا آوردن پا", muscleGroupId: "abs" },
  { id: "plank", name: "پلانک", muscleGroupId: "abs" },
  { id: "russian_twist", name: "چرخش روسی", muscleGroupId: "abs" },
  { id: "ab_wheel", name: "غلتک شکم", muscleGroupId: "abs" },
];

let muscleItem = document.getElementById("muscle-groups");
let exercisesElem = document.getElementById("exercise");
const btnRemoveFilter = document.getElementById("remove-filter");
const printBtn = document.getElementById("print-plan");

MuscleGroups.forEach((muscle) => {
  muscleItem.innerHTML += `<div id="${muscle.id}" class="bg-black text-white px-4 py-2 rounded-xl cursor-pointer filter-btn-muscle">
    ${muscle.name}
  </div>`;
});

function showMuscleItems() {
  exercisesElem.innerHTML = "";

  Exercises.forEach((exercise) => {
    const muscle = MuscleGroups.find((m) => m.id === exercise.muscleGroupId);

    const div = document.createElement("div");
    div.className =
      "w-full mt-2 p-4 bg-white rounded-xl grid grid-cols-2 items-center justify-between exercise-card shadow-sm hover:bg-gray-50";
    div.draggable = true;
    div.id = exercise.id;
    div.dataset.name = exercise.name;
    div.dataset.muscle = muscle.name;

    div.innerHTML = `
      <div>
        <span class="text-[#8b8b8b] text-[14px]">${muscle.name}</span>
        <p>${exercise.name}</p>
      </div>

      <div class="flex justify-end items-end">
        <input type="text" placeholder="تعداد" class="w-1/4 p-2 text-[12px] sets" dir="ltr">
        <label class="text-[12px]">ست</label>
        <input type="text" placeholder="تعداد" class="w-1/4 p-2 text-[12px] reps" dir="ltr">
        <label class="text-[12px]">حرکت</label>
      </div>
    `;

    div.addEventListener("drag", dragHandler);
    div.addEventListener("dragstart", dragStartHandler);
    div.addEventListener("dragend", dragEndHandler);

    exercisesElem.appendChild(div);
  });
}

function showItem(event) {
  exercisesElem.innerHTML = "";

  const allMuscles = document.querySelectorAll(".filter-btn-muscle");
  allMuscles.forEach((muscle) => {
    muscle.classList.remove("bg-red-800");
    muscle.classList.add("bg-black");
    btnRemoveFilter.classList.remove("hidden");
    btnRemoveFilter.classList.add("block");
  });

  const muscleElem = event.target;
  muscleElem.classList.remove("bg-black");
  muscleElem.classList.add("bg-red-800");

  const muscleID = muscleElem.id;
  Exercises.forEach((exercise) => {
    if (exercise.muscleGroupId === muscleID) {
      const muscle = MuscleGroups.find((m) => m.id === exercise.muscleGroupId);

      const div = document.createElement("div");
      div.className =
        "w-full mt-2 p-4 bg-white rounded-xl grid grid-cols-2 items-center justify-between exercise-card shadow-sm hover:bg-gray-50";
      div.draggable = true;
      div.id = exercise.id;
      div.dataset.name = exercise.name;
      div.dataset.muscle = muscle.name;

      div.innerHTML = `
      <div>
        <span class="text-[#8b8b8b] text-[14px]">${muscle.name}</span>
        <p>${exercise.name}</p>
      </div>

      <div class="flex justify-end items-end">
        <input type="text" placeholder="تعداد" class="w-1/4 p-2 text-[12px] sets" dir="ltr">
        <label class="text-[12px]">ست</label>
        <input type="text" placeholder="تعداد" class="w-1/4 p-2 text-[12px] reps" dir="ltr">
        <label class="text-[12px]">حرکت</label>
      </div>
    `;

      div.addEventListener("drag", dragHandler);
      div.addEventListener("dragstart", dragStartHandler);
      div.addEventListener("dragend", dragEndHandler);

      exercisesElem.appendChild(div);
    }
  });
}

const filterBtns = document.querySelectorAll(".filter-btn-muscle");
filterBtns.forEach(function (filterBtn) {
  filterBtn.addEventListener("click", showItem);
});

function exSearch() {
  const searchExercise = document.querySelector(".ex-search").value;
  exercisesElem.innerHTML = "";

  const results = Exercises.filter(exercise =>
    exercise.name.includes(searchExercise)
  );

  if (results.length === 0) {
    exercisesElem.innerHTML = `
      <p id="nothing" class="text-gray-500 text-center text-sm mt-10">
        چیزی برای نمایش وجود ندارد!
      </p>
    `;
    return;
  }

  results.forEach((exercise) => {
    const muscle = MuscleGroups.find(m => m.id === exercise.muscleGroupId);

    exercisesElem.innerHTML += `
      <div class="w-full mt-2 p-4 bg-white rounded-xl grid grid-cols-2 items-center justify-between exercise-card shadow-sm hover:bg-gray-50"
        draggable="true"
        ondrag="dragHandler()"
        ondragstart="dragStartHandler(event)"
        ondragend="dragEndHandler()"
        id="${exercise.id}"
        data-name="${exercise.name}"
        data-muscle="${muscle.name}">

        <div>
          <span class="text-[#8b8b8b] text-[14px]">${muscle.name}</span>
          <p>${exercise.name}</p>
        </div>

        <div class="flex justify-end items-end">
          <input type="text" placeholder="تعداد" class="w-1/4 p-2 text-[12px] sets" dir="ltr">
          <label class="text-[12px]">ست</label>
          <input type="text" placeholder="تعداد" class="w-1/4 p-2 text-[12px] reps" dir="ltr">
          <label class="text-[12px]">حرکت</label>
        </div>

      </div>
    `;
  });
}

document.querySelector(".ex-search").addEventListener("change", exSearch);

function removeFilterGroups() {
  showMuscleItems();
  const allMuscles = document.querySelectorAll(".bg-red-800, .bg-black");
  allMuscles.forEach((muscle) => {
    muscle.classList.remove("bg-red-800");
    muscle.classList.add("bg-black");
    btnRemoveFilter.classList.remove("block");
    btnRemoveFilter.classList.add("hidden");
  });
}
showMuscleItems();
btnRemoveFilter.addEventListener("click", removeFilterGroups);

const tabsContainer = document.querySelector("#days-tabs");
const daysContainer = document.querySelector("#workout-days");
const selectDays = document.querySelector("#days-count");

let activeDay = 1;

function createDays(daysCount) {
  tabsContainer.innerHTML = "";
  daysContainer.innerHTML = "";
  document.querySelector(".btns").classList.remove("hidden");
  document.querySelector("#plans").className = "h-fit mt-2";

  for (let i = 1; i <= daysCount; i++) {
    const btn = document.createElement("button");
    btn.textContent = "روز " + i;
    btn.dataset.day = i;
    btn.className = "day-btn px-3 py-1 rounded bg-black text-white";

    if (i === 1) btn.classList.add("active");

    tabsContainer.append(btn);

    const dayDiv = document.createElement("div");
    dayDiv.dataset.day = i;
    dayDiv.className = "day drop-zone mt-4 min-h-[200px] border rounded p-2";
    dayDiv.innerHTML =
      "<p class='text-gray-500 text-center text-sm print:hidden'> برنامه مورد نظر را به این بخش بکشید. </p>";
    document.querySelector("#nothing").className = "hidden";

    if (i !== 1) dayDiv.classList.add("hidden");

    dayDiv.addEventListener("drop", onDrop);
    dayDiv.addEventListener("dragover", dragOver);

    daysContainer.append(dayDiv);

    btn.addEventListener("click", () => {
      activeDay = i;

      document.querySelectorAll(".day").forEach((day) => {
        day.classList.toggle("hidden", day.dataset.day != i);
      });

      document
        .querySelectorAll(".day-btn")
        .forEach((b) => b.classList.remove("bg-red-800"));

      btn.classList.add("bg-red-800");
    });
  }
}
selectDays.addEventListener("change", function () {
  createDays(Number(this.value));
});

document.querySelector("#delete-plan").addEventListener("click", function () {
  document.querySelector("#nothing").className =
    "text-gray-500 text-center text-sm";
  document.querySelector("#plans").className = "hidden";
  document.querySelector(".btns").classList.add("hidden");
});
