
/* ==========================================
   GREEN SCAPE - GALLERY SYSTEM
   Version: 2.0
   Uses gallery-data.json
========================================== */

const GreenScapeGallery = {

  // GitHub information
  owner: "shahriarahsansamy570-jpg",
  repository: "GreenScape-Official",

  // GitHub Pages website address
  siteBase:
    "https://shahriarahsansamy570-jpg.github.io/GreenScape-Official",

  // Image folders
  worldFolder: "images/world/forest",
  personalFolder: "images/My Photography",

  // Gallery categories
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

  // Encode folder names and filenames safely
  encodePath(path) {
    return path
      .split("/")
      .map(part => encodeURIComponent(part))
      .join("/");
  },

  // Get the correct image folder
  getFolder(category) {

    if (category === "my-photography") {
      return this.personalFolder;
    }

    if (this.categories[category]) {
      return `${this.worldFolder}/${category}`;
    }

    return null;
  },

  // Get image URL
  getImageURL(folder, filename) {

    const fullPath = `${folder}/${filename}`;

    return `${this.siteBase}/${this.encodePath(fullPath)}`;
  },

  // Find gallery category from HTML
  getCategory() {

    const elements = [
      document.querySelector("[data-gallery-category]"),
      document.body
    ];

    for (const element of elements) {
      if (!element) continue;

      const category =
        element.getAttribute("data-gallery-category");

      if (category && this.categories[category]) {
        return category;
      }
    }

    return null;
  },

  // Find gallery container
  getGalleryContainer() {

    const selectors = [
      "[data-gallery-container]",
      "#galleryGrid",
      "#photoGallery",
      "#gallery",
      ".gallery-grid",
      ".photo-grid",
      ".gallery-container"
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);

      if (element) return element;
    }

    return null;
  },

  // Load gallery data
  async loadGallery() {

    const category = this.getCategory();
    const container = this.getGalleryContainer();

    if (!category) {
      console.error(
        "Green Scape: Gallery category not found."
      );
      return;
    }

    if (!container) {
      console.error(
        "Green Scape: Gallery container not found."
      );
      return;
    }

    const folder = this.getFolder(category);

    if (!folder) {
      this.showMessage(
        container,
        "This gallery category was not found."
      );
      return;
    }

    container.innerHTML =
      '<p class="gallery-loading">Loading beautiful nature photos...</p>';

    try {

      const response = await fetch(
        `${this.siteBase}/gallery-data.json`,
        { cache: "no-cache" }
      );

      if (!response.ok) {
        throw new Error(
          `Could not load gallery-data.json (${response.status})`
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

      if (filenames.length === 0) {
        this.showMessage(
          container,
          "No photos have been added to this gallery yet."
        );
        return;
      }

      this.currentImages = filenames.map(filename =>
        this.getImageURL(folder, filename)
      );

      this.displayImages(container, filenames, folder);

    } catch (error) {

      console.error("Green Scape Gallery Error:", error);

      this.showMessage(
        container,
        "Unable to load photos. Please check gallery-data.json."
      );
    }
  },

  // Display images
  displayImages(container, filenames, folder) {

    container.innerHTML = "";

    filenames.forEach((filename, index) => {

      const imageURL = this.getImageURL(folder, filename);

      const card = document.createElement("div");
      card.className = "photo-card";

      const image = document.createElement("img");
      image.src = imageURL;
      image.alt = filename.replace(/\.[^/.]+$/, "");
      image.loading = "lazy";
      image.decoding = "async";

      const caption = document.createElement("p");
      caption.className = "photo-caption";
      caption.textContent = filename.replace(/\.[^/.]+$/, "");

      image.onerror = () => {
        card.remove();
      };

      card.appendChild(image);
      card.appendChild(caption);

      card.addEventListener("click", () => {
        this.openLightbox(index);
      });

      container.appendChild(card);
    });
  },

  // Show messages
  showMessage(container, message) {

    container.innerHTML = "";

    const paragraph = document.createElement("p");
    paragraph.className = "gallery-message";
    paragraph.textContent = message;

    container.appendChild(paragraph);
  },

  // Create lightbox
  createLightbox() {

    if (document.getElementById("greenScapeLightbox")) {
      return;
    }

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

  // Open lightbox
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

  // Update lightbox image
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

  // Previous image
  previousImage() {

    if (!this.currentImages.length) return;

    this.currentIndex =
      (this.currentIndex - 1 + this.currentImages.length) %
      this.currentImages.length;

    this.updateLightbox();
  },

  // Next image
  nextImage() {

    if (!this.currentImages.length) return;

    this.currentIndex =
      (this.currentIndex + 1) % this.currentImages.length;

    this.updateLightbox();
  },

  // Close lightbox
  closeLightbox() {

    const lightbox =
      document.getElementById("greenScapeLightbox");

    if (!lightbox) return;

    lightbox.classList.remove("active");

    document.body.style.overflow = "";
  },

  // Keyboard controls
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

  // Start gallery
  init() {

    this.setupKeyboard();
    this.loadGallery();

  }

};


// Start after page loads
document.addEventListener("DOMContentLoaded", () => {

  GreenScapeGallery.init();

});
