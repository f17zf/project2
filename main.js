// start fresh when the page opens
const root = document.documentElement;
const themeBtn = document.querySelector("#themeBtn");
const savedCount = document.querySelector("#savedCount");
const savedIds = [];

// switch the colours and button label together
themeBtn.addEventListener("click", () => {
  const goDark = root.getAttribute("data-bs-theme") !== "dark";
  root.setAttribute("data-bs-theme", goDark ? "dark" : "light");
  themeBtn.textContent = goDark ? "Light mode" : "Dark mode";
  themeBtn.setAttribute("aria-pressed", goDark);
});

const menu = document.querySelector("#siteMenu");
const menuToggle = document.querySelector(".menu-toggle");

// bootstrap handles focus + closing; keep the trigger state accurate
menu.addEventListener("shown.bs.drawer", () => {
  menuToggle.setAttribute("aria-expanded", "true");
});
menu.addEventListener("hidden.bs.drawer", () => {
  menuToggle.setAttribute("aria-expanded", "false");
});

// free workshops get a clear label
function priceLabel(price) {
  if (price === 0) {
    return "Free";
  }
  return "$" + price + " CAD";
}

// one card from one workshop
function cardHTML(item) {
  const isSaved = savedIds.includes(item.id);
  return `
    <div class="col-12 md:col-6 lg:col-4">
      <article class="card h-100 event-card">
        <img class="card-img-top" src="${item.image}" alt="${item.alt}" width="800" height="400" loading="lazy">
        <div class="card-body d-flex flex-column">
          <p class="card-category">${item.category}</p>
          <h3>${item.title}</h3>
          <p class="description">${item.description}</p>
          <div class="mt-auto">
            <div class="card-meta"><span>${item.duration}</span><strong>${priceLabel(item.price)}</strong></div>
            <div class="card-actions">
              <a href="detail.html" class="btn-solid theme-primary" aria-label="${item.id === 1 ? "Details for Clay, slowly" : "View the featured workshop: Clay, slowly"}">${item.id === 1 ? "Details" : "Featured workshop"} <span aria-hidden="true">→</span></a>
              <button type="button" class="btn-outline theme-primary save-btn${isSaved ? " is-saved" : ""}" data-id="${item.id}" aria-label="Save or unsave ${item.title}" aria-pressed="${isSaved}">${isSaved ? "Saved" : "Save"}</button>
            </div>
          </div>
        </div>
      </article>
    </div>`;
}

const eventList = document.querySelector("#eventList");
if (eventList) {
  eventList.innerHTML = items.map(cardHTML).join("");

  // one listener for every save button
  eventList.addEventListener("click", event => {
    const btn = event.target.closest(".save-btn");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const isSaved = !savedIds.includes(id);
    if (isSaved) {
      savedIds.push(id);
    } else {
      savedIds.splice(savedIds.indexOf(id), 1);
    }
    btn.classList.toggle("is-saved", isSaved);
    btn.textContent = isSaved ? "Saved" : "Save";
    btn.setAttribute("aria-pressed", isSaved);
    savedCount.textContent = savedIds.length;
  });
}

// show a bit more about the featured workshop
if (document.querySelector("#detailTitle")) {
  const readMoreBtn = document.querySelector("#readMoreBtn");
  const extra = document.querySelector("#detailExtra");

  // a little more detail, only when wanted
  readMoreBtn.addEventListener("click", () => {
    const isHidden = extra.classList.toggle("d-none");
    readMoreBtn.textContent = isHidden ? "Read more" : "Show less";
    readMoreBtn.setAttribute("aria-expanded", !isHidden);
  });
}

const form = document.querySelector("#contactForm");
if (form) {
  const message = document.querySelector("#message");
  const messageCount = document.querySelector("#messageCount");
  const formStatus = document.querySelector("#formStatus");
  // keep track of the message length
  function updateCharacterCount() {
    messageCount.textContent = `${message.value.length} / 500 characters`;
  }
  updateCharacterCount();
  message.addEventListener("input", updateCharacterCount);

  // show the error next to its field
  function showError(input, text) {
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");
    document.querySelector(`#${input.id}Feedback`).textContent = text;
  }

  // clear old feedback before checking again
  function clearError(input) {
    input.classList.remove("is-invalid");
    input.setAttribute("aria-invalid", "false");
    document.querySelector(`#${input.id}Feedback`).textContent = "";
  }

  // check required fields, email and message length
  function checkField(input) {
    clearError(input);
    if (input.validity.valueMissing) {
      showError(input, input.type === "checkbox" ? "Please tick the consent box." : "Please fill in this field.");
      return false;
    }
    if (input.validity.typeMismatch) {
      showError(input, "Enter an email address, like name@example.com.");
      return false;
    }
    if (input.id === "message" && input.value.length < 10) {
      showError(input, "Please write at least 10 characters.");
      return false;
    }
    return true;
  }

  // check the form before showing the message
  form.addEventListener("submit", event => {
    event.preventDefault();
    let allGood = true;
    form.querySelectorAll("[required]").forEach(input => {
      if (!checkField(input)) allGood = false;
    });
    if (!allGood) {
      formStatus.textContent = "Please check the marked fields. Nothing has been sent.";
      form.querySelector(".is-invalid").focus();
      return;
    }
    const name = document.querySelector("#firstName").value;
    formStatus.textContent = `Thanks, ${name}. Your form is complete.`;
    form.reset();
    updateCharacterCount();
    formStatus.focus();
  });

  // recheck a field while it is being fixed
  form.addEventListener("input", event => {
    formStatus.textContent = "";
    if (event.target.classList.contains("is-invalid")) checkField(event.target);
  });
  form.addEventListener("change", event => {
    if (event.target.classList.contains("is-invalid")) checkField(event.target);
  });
}
