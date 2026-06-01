const saveBtnName = document.querySelector(".save-name");
const noBtnName = document.querySelector(".no-name");
const loginElem = document.querySelector("#setup-page");
const planTitlePrint = document.querySelector("#plan-title");
const container = document.getElementById("saved-plans-grid");
const coachNameElem = document.createElement("p");
coachNameElem.setAttribute("id", "coachName");

saveBtnName.addEventListener("click", () => {
  const coachName = document.querySelector("#coach-name").value.trim();

  if (coachName !== "" && coachName.length >= 3) {
    localStorage.setItem("coachName", coachName);
    loginElem.classList.add("hidden");
    showCoachName();
  } else {
    document.querySelector("#error-name").textContent =
      "نام خود را اشتباه وارد کردید.";
  }
});

noBtnName.addEventListener("click", () => {
  localStorage.setItem("coachName", "");
  loginElem.classList.add("hidden");
});

function showCoachName() {
  const coach = localStorage.getItem("coachName");
  const coachNameP = document.getElementById("coachName");
  if (coach) {
    loginElem.classList.add("hidden");

    coachNameP.textContent = `| نام مربی یا باشگاه: ${coach}`;

    planTitlePrint.append(coachNameP);
  }
}

showCoachName();

export function savePlanData() {
  const days = document.querySelectorAll(".day");

  const daysData = [];

  days.forEach((day, index) => {
    const exercises = [];

    const cards = day.querySelectorAll(".exercise-card");

    cards.forEach((card) => {
      const exercise = {
        name: card.dataset.name,
        muscle: card.dataset.muscle,
        sets: card.querySelector(".sets").value,
        reps: card.querySelector(".reps").value,
      };

      exercises.push(exercise);
    });

    daysData.push({
      day: index + 1,
      exercises: exercises,
    });
  });

  const plan = {
    id: crypto.randomUUID(),
    athlete: document.querySelector("#athlete-name").value,
    coach: localStorage.getItem("coachName"),
    createdAt: new Date().toISOString(),
    days: daysData,
  };

  const plans = JSON.parse(localStorage.getItem("workoutPlans")) || [];

  plans.push(plan);

  localStorage.setItem("workoutPlans", JSON.stringify(plans));

  renderSavedPlans();
}

document.querySelector("#print-plan").addEventListener("click", savePlanData);

export function renderSavedPlans() {
  container.innerHTML = "";

  const plans = JSON.parse(localStorage.getItem("workoutPlans")) || [];

  if (plans.length === 0) {
    container.innerHTML = `
      <p class="text-gray-500 text-sm">
        چیزی برای نمایش وجود ندارد!
      </p>
    `;
    return;
  }

  plans
    .slice()
    .reverse()
    .forEach((plan) => {
      const totalExercises = plan.days.reduce((sum, day) => {
        return sum + day.exercises.length;
      }, 0);

      const card = document.createElement("div");

      card.className = "border rounded-xl p-4 bg-white shadow-sm";

      card.innerHTML = `
      <div class="flex justify-between">
        <div>
          <h4 class="font-semibold text-black">${plan.athlete}</h4>
          <p class="text-sm text-gray-500 mt-1">${plan.days.length} روز تمرین</p>
          <p class="text-sm text-gray-500">${totalExercises} حرکت</p>
        </div>

        <div>
          <button data-id="${plan.id}" class="delete-plan px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded">
            حذف
          </button>

          <button data-id="${plan.id}" class="print-plan px-3 py-1 border rounded hover:bg-black hover:text-white">
            چاپ
          </button>
        </div>
      </div>
    `;

      container.appendChild(card);
    });
}

export function deletePlan(id) {
  let plans = JSON.parse(localStorage.getItem("workoutPlans")) || [];

  plans = plans.filter((plan) => plan.id !== id);

  localStorage.setItem("workoutPlans", JSON.stringify(plans));

  renderSavedPlans();
}

export function printPlan(id) {
  const plans = JSON.parse(localStorage.getItem("workoutPlans")) || [];

  const plan = plans.find((p) => p.id === id);

  if (!plan) return;

  renderPrintLayout(plan);

  window.print();

  location.reload();
}

function renderPrintLayout(plan) {
  let html = "";

  html += `<h1>برنامه تمرینی</h1>`;
  html += `<h2>${plan.athlete}</h2>`;

  plan.days.forEach((day, index) => {
    html += `<h3>روز ${index + 1}</h3>`;

    html += `<table border="1" style="width:100%; border-collapse:collapse">`;

    html += `
      <tr>
        <th>حرکت</th>
        <th>ست</th>
        <th>تکرار</th>
      </tr>
    `;

    day.exercises.forEach((ex) => {
      html += `
        <tr>
          <td>${ex.name}</td>
          <td>${ex.sets}</td>
          <td>${ex.reps}</td>
        </tr>
      `;
    });

    html += `</table><br>`;
  });

  document.body.innerHTML = html;
}

export function athleteSearch() {
  const searchAthlete = document
    .querySelector(".athlete-search")
    .value.toLowerCase();

  container.innerHTML = "";

  const plans = JSON.parse(localStorage.getItem("workoutPlans")) || [];

  plans.forEach((plan) => {
    if (plan.athlete.toLowerCase().includes(searchAthlete)) {
      const totalExercises = plan.days.reduce((sum, day) => {
        return sum + day.exercises.length;
      }, 0);

      const card = document.createElement("div");

      card.className =
        "flex justify-between border rounded-xl p-4 bg-white shadow-sm";

      card.innerHTML = `
        <div>
          <h4 class="font-semibold text-black">${plan.athlete}</h4>
          <p class="text-sm text-gray-500 mt-1">${plan.days.length} روز تمرین</p>
          <p class="text-sm text-gray-500">${totalExercises} حرکت</p>
        </div>

        <div>
          <button data-id="${plan.id}" class="delete-plan px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded">
            حذف
          </button>

          <button data-id="${plan.id}" class="print-plan px-3 py-1 border rounded hover:bg-black hover:text-white">
            چاپ
          </button>
        </div>
      `;

      container.appendChild(card);
    }
  });
}

document
  .querySelector(".athlete-search")
  .addEventListener("input", athleteSearch);

container.addEventListener("click", (e) => {
  if (e.target.classList.contains("delete-plan")) {
    const id = e.target.dataset.id;
    deletePlan(id);
  }

  if (e.target.classList.contains("print-plan")) {
    const id = e.target.dataset.id;
    printPlan(id);
  }
});

document.addEventListener("DOMContentLoaded", renderSavedPlans);
