
/* ==========================================
   GREEN SCAPE - GALLERY SYSTEM
   Version: 3.0
   JSON Gallery + Fullscreen Lightbox
========================================== */

const GreenScapeGallery = {

  owner: "shahriarahsansamy570-jpg",
  repository: "GreenScape-Official",

  siteBase:
    "https://shahriarahsansamy570-jpg.github.io/GreenScape-Official",

  worldFolder: "images/world/forest",
  personalFolder: "images/My Photography",

  categories: {
    animals: "Animals",
    birds: "Birds",
    flowers: "Flowers",
    forest: "Forest",
    "green-fields": "Green Fields",
    mountains: "Mountains",
    "night-sky": "Night Sky",
    rivers: "Rivers",
    "sea-beach": "Sea & Beach",
    sunset: "Sunset",
    waterfall: "Waterfall",
    "my-photography": "My Photography"
  },

  imageExtensions: /\.(jpg|jpeg|png|webp|gif)$/i,

  currentImages: [],
  currentIndex: 0,

  encodePath(path) {
    return path
      .split("/")
      .map(part => encodeURIComponent(part))
      .join("/");
  },

  getFolder(category) {

    if (category === "my-photography") {
      return this.personalFolder;
    }

    if (this.categories[category]) {
      return `${this.worldFolder}/${category}`;
    }

    return null;
  },

  getImageURL(folder, filename) {

    const fullPath = `${folder}/${filename}`;

    return `${this.siteBase}/${this.encodePath(fullPath)}`;
  },

  getCategory() {

    const element =
      document.querySelector("[data-gallery-category]");

    if (!element) return null;

    const category =
      element.getAttribute("data-gallery-category");

    return this.categories[category] ? category : null;
  },

  getGalleryContainer() {

    return document.querySelector(
      "[data-gallery-container], #galleryGrid, #photoGallery, #gallery, .gallery-grid, .photo-grid, .gallery-container"
    );
  },

  async loadGallery() {

    const category = this.getCategory();
    const container = this.getGalleryContainer();

    if (!category || !container) {
      console.error("Green Scape: Gallery setup not found.");
      return;
    }

    const folder = this.getFolder(category);

    container.innerHTML =
      '<p class="message">Loading beautiful nature photos...</p>';

    try {

      const response = await fetch(
        `${this.siteBase}/gallery-data.json`,
        { cache: "no-cache" }
      );

      if (!response.ok) {
        throw new Error(
          `Gallery data error: ${response.status}`
        );
      }

      const data = await response.json();
      const categoryData = data[category];

      let filenames = [];

      if (Array.isArray(categoryData)) {
        filenames = categoryData;
      } else if (categoryData && Array.isArray(categoryData.files)) {
        filenames = categoryData.files;
      } else if (categoryData && Array.isArray(categoryData.images)) {
        filenames = categoryData.images;
      }

      filenames = filenames.filter(filename =>
        typeof filename === "string" &&
        this.imageExtensions.test(filename)
      );

      if (!filenames.length) {
        this.showMessage(
          container,
          "No photos have been added yet."
        );
        return;
      }

      await this.displayImages(container, filenames, folder);

    } catch (error) {

      console.error("Green Scape Gallery Error:", error);

      this.showMessage(
        container,
        "Unable to load photos. Please check gallery-data.json."
      );
    }
  },

  // Check which image files actually exist
  checkImage(url) {

    return new Promise(resolve => {

      const image = new Image();

      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);

      image.src = url;
    });
  },

  // Display available photos
  async displayImages(container, filenames, folder) {

    container.innerHTML = "";

    const checkedImages = await Promise.all(
      filenames.map(async filename => {

        const url = this.getImageURL(folder, filename);

        const available = await this.checkImage(url);

        return available
          ? { filename, url }
          : null;
      })
    );

    const validImages = checkedImages.filter(Boolean);

    this.currentImages = validImages.map(item => item.url);

    if (!validImages.length) {
      this.showMessage(
        container,
        "No uploaded photos are available yet."
      );
      return;
    }

    validImages.forEach((item, index) => {

      const card = document.createElement("div");
      card.className = "photo-card";

      const image = document.createElement("img");
      image.src = item.url;
      image.alt = item.filename;
      image.loading = "lazy";
      image.decoding = "async";

      const caption = document.createElement("p");
      caption.className = "photo-caption";

      caption.textContent =
        item.filename.replace(/\.[^/.]+$/, "");

      card.appendChild(image);
      card.appendChild(caption);

     card.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();

  console.log("Green Scape: Photo clicked!", index);

  this.openLightbox(index);
});

image.style.cursor = "zoom-in";

image.addEventListener("click", (event) => {
  event.preventDefault();
  event.stopPropagation();

  this.openLightbox(index);
});
      container.appendChild(card);
    });
  },

  showMessage(container, message) {

    container.innerHTML = "";

    const paragraph = document.createElement("p");
    paragraph.className = "message";
    paragraph.textContent = message;

    container.appendChild(paragraph);
  },

  // Add Lightbox design automatically
  addLightboxStyles() {

    if (document.getElementById("greenScapeLightboxStyles")) {
      return;
    }

    const style = document.createElement("style");

    style.id = "greenScapeLightboxStyles";

    style.textContent = `
      .green-scape-lightbox {
        display: none;
        position: fixed;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 999999;
        background: rgba(0, 0, 0, 0.96);
        align-items: center;
        justify-content: center;
        padding: 65px 65px 75px;
      }

      .green-scape-lightbox.active {
        display: flex;
      }

      .green-scape-lightbox .lightbox-image {
        display: block;
        max-width: 100%;
        max-height: 82vh;
        width: auto;
        height: auto;
        object-fit: contain;
        border-radius: 12px;
        box-shadow: 0 0 35px rgba(100, 255, 100, 0.18);
      }

      .green-scape-lightbox button {
        position: absolute;
        border: 1px solid rgba(130, 255, 120, 0.5);
        background: rgba(10, 45, 18, 0.85);
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: 0.25s;
      }

      .green-scape-lightbox button:hover {
        background: #65ff65;
        color: #06200a;
        box-shadow: 0 0 18px #65ff65;
      }

      .green-scape-lightbox .lightbox-close {
        top: 18px;
        right: 22px;
        width: 46px;
        height: 46px;
        border-radius: 50%;
        font-size: 32px;
      }

      .green-scape-lightbox .lightbox-prev,
      .green-scape-lightbox .lightbox-next {
        top: 50%;
        transform: translateY(-50%);
        width: 48px;
        height: 58px;
        border-radius: 12px;
        font-size: 25px;
      }

      .green-scape-lightbox .lightbox-prev {
        left: 15px;
      }

      .green-scape-lightbox .lightbox-next {
        right: 15px;
      }

      .green-scape-lightbox .lightbox-caption {
        position: absolute;
        bottom: 22px;
        left: 10px;
        right: 10px;
        text-align: center;
        color: #aaff9d;
        font-size: 14px;
        font-family: Arial, sans-serif;
      }

      @media(max-width:600px) {
        .green-scape-lightbox {
          padding: 65px 45px 75px;
        }

        .green-scape-lightbox .lightbox-image {
          max-width: 100%;
          max-height: 75vh;
        }

        .green-scape-lightbox .lightbox-prev,
        .green-scape-lightbox .lightbox-next {
          width: 34px;
          height: 45px;
          font-size: 19px;
        }

        .green-scape-lightbox .lightbox-prev {
          left: 5px;
        }

        .green-scape-lightbox .lightbox-next {
          right: 5px;
        }

        .green-scape-lightbox .lightbox-close {
          top: 12px;
          right: 12px;
        }
      }
    `;

    document.head.appendChild(style);
  },

  // Create Lightbox
  createLightbox() {

    if (document.getElementById("greenScapeLightbox")) {
      return;
    }

    this.addLightboxStyles();

    const lightbox = document.createElement("div");

    lightbox.id = "greenScapeLightbox";
    lightbox.className = "green-scape-lightbox";

    lightbox.innerHTML = `
      <button class="lightbox-close" aria-label="Close">&times;</button>

      <button class="lightbox-prev" aria-label="Previous photo">
        &#10094;
      </button>

      <img class="lightbox-image" src="" alt="Nature photograph">

      <button class="lightbox-next" aria-label="Next photo">
        &#10095;
      </button>

      <div class="lightbox-caption"></div>
    `;

    document.body.appendChild(lightbox);

    lightbox.querySelector(".lightbox-close")
      .addEventListener("click", () => this.closeLightbox());

    lightbox.querySelector(".lightbox-prev")
      .addEventListener("click", () => this.previousImage());

    lightbox.querySelector(".lightbox-next")
      .addEventListener("click", () => this.nextImage());

    lightbox.addEventListener("click", event => {

      if (event.target === lightbox) {
        this.closeLightbox();
      }
    });
  },

  openLightbox(index) {

    if (!this.currentImages.length) return;

    this.createLightbox();

    this.currentIndex = index;

    const lightbox =
      document.getElementById("greenScapeLightbox");

    lightbox.classList.add("active");

    document.body.style.overflow = "hidden";

    this.updateLightbox();
  },

  updateLightbox() {

    const lightbox =
      document.getElementById("greenScapeLightbox");

    if (!lightbox) return;

    const image =
      lightbox.querySelector(".lightbox-image");

    const caption =
      lightbox.querySelector(".lightbox-caption");

    const imageURL = this.currentImages[this.currentIndex];

    image.src = imageURL;

    caption.textContent =
      decodeURIComponent(
        imageURL.split("/").pop()
      ).replace(/\.[^/.]+$/, "");
  },

  previousImage() {

    if (!this.currentImages.length) return;

    this.currentIndex =
      (this.currentIndex - 1 + this.currentImages.length) %
      this.currentImages.length;

    this.updateLightbox();
  },

  nextImage() {

    if (!this.currentImages.length) return;

    this.currentIndex =
      (this.currentIndex + 1) % this.currentImages.length;

    this.updateLightbox();
  },

  closeLightbox() {

    const lightbox =
      document.getElementById("greenScapeLightbox");

    if (!lightbox) return;

    lightbox.classList.remove("active");

    document.body.style.overflow = "";
  },

  setupKeyboard() {

    document.addEventListener("keydown", event => {

      const lightbox =
        document.getElementById("greenScapeLightbox");

      if (!lightbox ||
          !lightbox.classList.contains("active")) {
        return;
      }

      if (event.key === "Escape") {
        this.closeLightbox();
      }

      if (event.key === "ArrowLeft") {
        this.previousImage();
      }

      if (event.key === "ArrowRight") {
        this.nextImage();
      }
    });
  },

  init() {

    this.setupKeyboard();
    this.loadGallery();
  }
};


// Start gallery after page loads
document.addEventListener("DOMContentLoaded", () => {

  GreenScapeGallery.init();

});
