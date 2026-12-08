const projectImages = {
  smartemr: [
    // Add images as { src: "./assets/images/smartemr/example.png", alt: "SmartEMR 화면 설명" }.
    { src: "SmartEMR-Portfolio/Images/Screens/login.png", alt: "로그인 화면" },
    { src: "SmartEMR-Portfolio/Images/Screens/desk.png", alt: "접수 화면" },
    { src: "SmartEMR-Portfolio/Images/Screens/consultation.png", alt: "진료 화면" },
    { src: "SmartEMR-Portfolio/Images/SmartEMR_System_Architecture.png", alt: "시스템 아키텍쳐" }
  ],
  minimes: [
    // Add images as { src: "./assets/images/minimes/example.png", alt: "MiniMES 화면 설명" }.
    { src: "MiniMES-Portfolio/Images/login.png", alt: "로그인 화면" },
    { src: "MiniMES-Portfolio/Images/main.png", alt: "메인 화면" },
    { src: "MiniMES-Portfolio/Images/masterdata.png", alt: "기준정보 관리 화면" },
    { src: "MiniMES-Portfolio/Images/MiniMES_System_Arcitecture.png", alt: "시스템 아키텍쳐" }
  ]
};

const lightbox = document.querySelector(".image-lightbox");
const lightboxImage = lightbox.querySelector(".lightbox-image");

document.querySelectorAll("[data-gallery]").forEach((gallery) => {
  const images = projectImages[gallery.dataset.gallery];
  if (!images) {
    throw new Error(`Missing image list for gallery: ${gallery.dataset.gallery}`);
  }

  const placeholder = gallery.querySelector(".gallery-placeholder");
  const imageButton = gallery.querySelector(".gallery-image-button");
  const image = gallery.querySelector(".gallery-image");
  const previousButton = gallery.querySelector(".gallery-previous");
  const nextButton = gallery.querySelector(".gallery-next");
  const footer = gallery.querySelector(".gallery-footer");
  const count = gallery.querySelector(".gallery-count");
  const indicators = gallery.querySelector(".gallery-indicators");

  if (images.length === 0) {
    return;
  }

  let currentIndex = 0;
  let loadId = 0;
  let pointerStart = null;
  let ignoreNextClick = false;
  let hasDisplayedImage = false;
  const indicatorButtons = images.map((item, index) => {
    const indicator = document.createElement("button");
    indicator.className = "gallery-indicator";
    indicator.type = "button";
    indicator.setAttribute("aria-label", `${index + 1}번 이미지 보기`);
    indicator.addEventListener("click", () => {
      showImage(index, index < currentIndex ? -1 : 1);
    });
    indicators.append(indicator);
    return indicator;
  });

  footer.hidden = false;
  if (images.length > 1) {
    previousButton.hidden = false;
    nextButton.hidden = false;
  }

  function showImage(index, direction = 1) {
    currentIndex = (index + images.length) % images.length;
    const item = images[currentIndex];
    const currentLoadId = ++loadId;

    if (!hasDisplayedImage) {
      placeholder.hidden = false;
    }
    imageButton.classList.remove("is-visible");
    imageButton.hidden = true;
    imageButton.dataset.direction = direction < 0 ? "previous" : "next";
    image.alt = item.alt;
    count.textContent = `${currentIndex + 1} / ${images.length}`;
    indicatorButtons.forEach((indicator, indicatorIndex) => {
      indicator.classList.toggle("active", indicatorIndex === currentIndex);
      indicator.setAttribute("aria-current", indicatorIndex === currentIndex ? "true" : "false");
    });

    image.onload = () => {
      if (currentLoadId !== loadId) {
        return;
      }
      hasDisplayedImage = true;
      placeholder.hidden = true;
      imageButton.hidden = false;
      window.requestAnimationFrame(() => {
        if (currentLoadId === loadId && !imageButton.hidden) {
          imageButton.classList.add("is-visible");
        }
      });
    };
    image.onerror = () => {
      if (currentLoadId !== loadId) {
        return;
      }
      hasDisplayedImage = false;
      placeholder.hidden = false;
      imageButton.classList.remove("is-visible");
      imageButton.hidden = true;
    };
    image.src = item.src;
  }

  previousButton.addEventListener("click", () => showImage(currentIndex - 1, -1));
  nextButton.addEventListener("click", () => showImage(currentIndex + 1, 1));
  imageButton.addEventListener("click", () => {
    if (ignoreNextClick) {
      ignoreNextClick = false;
      return;
    }
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightbox.showModal();
  });

  gallery.querySelector(".gallery-viewport").addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") {
      pointerStart = { x: event.clientX, y: event.clientY };
    }
  });
  gallery.querySelector(".gallery-viewport").addEventListener("pointerup", (event) => {
    if (!pointerStart) {
      return;
    }
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      showImage(currentIndex + (deltaX < 0 ? 1 : -1), deltaX < 0 ? 1 : -1);
      ignoreNextClick = true;
      window.setTimeout(() => { ignoreNextClick = false; }, 400);
    }
  });
  gallery.querySelector(".gallery-viewport").addEventListener("pointercancel", () => {
    pointerStart = null;
  });

  showImage(currentIndex);
});

lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    lightbox.close();
  }
});
