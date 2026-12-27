
/* ==========================================
   GREEN SCAPE - AUTOMATIC MEDIA GALLERY
   Version: 4.0
   Images + Videos + JSON Loader
========================================== */

const GreenScapeGallery = {

  owner: "shahriarahsansamy570-jpg",
  repository: "GreenScape-Official",

  siteBase:
    "https://shahriarahsansamy570-jpg.github.io/GreenScape-Official",

  worldFolder: "images/world/forest",
  personalFolder: "images/My Photography",
  videoFolder: "videos",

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
    "my-photography": "My Photography",
    videos: "Videos"
  },

  imageExtensions: /\.(jpg|jpeg|png|webp|gif)$/i,
  videoExtensions: /\.(mp4|webm|ogg)$/i,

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

    if (category === "videos") {
      return this.videoFolder;
    }

    if (this.categories[category]) {
      return `${this.worldFolder}/${category}`;
    }

    return null;
  },

  getMediaURL(folder, filename) {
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
    const isVideoGallery = category === "videos";

    container.innerHTML = isVideoGallery
      ? '<p class="message">Loading videos...</p>'
      : '<p class="message">Loading beautiful nature photos...</p>';

    try {

      const response = await fetch(
        `${this.siteBase}/gallery-data.json`,
        { cache: "no-cache" }
      );

      if (!response.ok) {
        throw new Error(`Gallery data error: ${response.status}`);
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

      const extension = isVideoGallery
        ? this.videoExtensions
        : this.imageExtensions;

      filenames = filenames.filter(filename =>
        typeof filename === "string" &&
        extension.test(filename)
      );

      if (!filenames.length) {
        this.showMessage(
          container,
          isVideoGallery
            ? "No videos have been added yet."
            : "No photos have been added yet."
        );
        return;
      }

      if (isVideoGallery) {
        await this.displayVideos(container, filenames, folder);
      } else {
        await this.displayImages(container, filenames, folder);
      }

    } catch (error) {

      console.error("Green Scape Gallery Error:", error);

      this.showMessage(
        container,
        "Unable to load gallery data. Please check gallery-data.json."
      );
    }
  },

  checkImage(url) {
    return new Promise(resolve => {
      const image = new Image();

      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);

      image.src = url;
    });
  },

  checkVideo(url) {
    return new Promise(resolve => {

      const video = document.createElement("video");
      let finished = false;

      const done = result => {
        if (finished) return;
        finished = true;
        video.removeAttribute("src");
        video.load();
        resolve(result);
      };

      video.preload = "metadata";

      video.onloadedmetadata = () => done(true);
      video.onerror = () => done(false);

      video.src = url;
      video.load();

      setTimeout(() => done(false), 15000);
    });
  },

  async displayImages(container, filenames, folder) {

    container.innerHTML = "";

    const checkedImages = await Promise.all(
      filenames.map(async filename => {

        const url = this.getMediaURL(folder, filename);
        const available = await this.checkImage(url);

        return available ? { filename, url } : null;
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
      image.style.cursor = "zoom-in";

      const caption = document.createElement("p");
      caption.className = "photo-caption";
      caption.textContent =
        item.filename.replace(/\.[^/.]+$/, "");

      card.appendChild(image);
      card.appendChild(caption);

      card.addEventListener("click", () => {
        this.openLightbox(index);
      });

      container.appendChild(card);
    });
  },

  async displayVideos(container, filenames, folder) {

    container.innerHTML = "";

    const checkedVideos = await Promise.all(
      filenames.map(async filename => {

        const url = this.getMediaURL(folder, filename);
        const available = await this.checkVideo(url);

        return available ? { filename, url } : null;
      })
    );

    const validVideos = checkedVideos.filter(Boolean);

    if (!validVideos.length) {
      this.showMessage(
        container,
        "No uploaded videos are available yet."
      );
      return;
    }

    validVideos.forEach(item => {

      const card = document.createElement("div");
      card.className = "photo-card video-card";

      const video = document.createElement("video");

      video.src = item.url;
      video.controls = true;
      video.preload = "metadata";
      video.playsInline = true;
      video.setAttribute("controlsList", "nodownload");
      video.style.width = "100%";
      video.style.display = "block";
      video.style.borderRadius = "12px";
      video.style.background = "#000";

      const caption = document.createElement("p");
      caption.className = "photo-caption";
      caption.textContent =
        item.filename.replace(/\.[^/.]+$/, "");

      card.appendChild(video);
      card.appendChild(caption);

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
        z-index: 999999;
        background: rgba(0,0,0,.96);
        align-items: center;
        justify-content: center;
        padding: 65px;
      }

      .green-scape-lightbox.active {
        display: flex;
      }

      .green-scape-lightbox .lightbox-image {
        max-width: 100%;
        max-height: 82vh;
        object-fit: contain;
        border-radius: 12px;
      }

      .green-scape-lightbox button {
        position: absolute;
        border: 1px solid rgba(130,255,120,.5);
        background: rgba(10,45,18,.85);
        color: white;
        cursor: pointer;
        border-radius: 10px;
        padding: 12px 18px;
        font-size: 22px;
      }

      .green-scape-lightbox button:hover {
        background: #65ff65;
        color: #06200a;
      }

      .green-scape-lightbox .lightbox-close {
        top: 18px;
        right: 22px;
      }

      .green-scape-lightbox .lightbox-prev {
        left: 15px;
        top: 50%;
      }

      .green-scape-lightbox .lightbox-next {
        right: 15px;
        top: 50%;
      }

      .green-scape-lightbox .lightbox-caption {
        position: absolute;
        bottom: 22px;
        color: #aaff9d;
        text-align: center;
      }

      @media(max-width:600px) {
        .green-scape-lightbox {
          padding: 50px 40px;
        }
      }
    `;

    document.head.appendChild(style);
  },

  createLightbox() {

    if (document.getElementById("greenScapeLightbox")) return;

    this.addLightboxStyles();

    const lightbox = document.createElement("div");

    lightbox.id = "greenScapeLightbox";
    lightbox.className = "green-scape-lightbox";

    lightbox.innerHTML = `
      <button class="lightbox-close" aria-label="Close">&times;</button>
      <button class="lightbox-prev" aria-label="Previous photo">&#10094;</button>
      <img class="lightbox-image" src="" alt="Nature photograph">
      <button class="lightbox-next" aria-label="Next photo">&#10095;</button>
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

    const image = lightbox.querySelector(".lightbox-image");
    const caption = lightbox.querySelector(".lightbox-caption");

    const imageURL = this.currentImages[this.currentIndex];

    image.src = imageURL;

    caption.textContent =
      decodeURIComponent(imageURL.split("/").pop())
        .replace(/\.[^/.]+$/, "");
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

      if (event.key === "Escape") this.closeLightbox();
      if (event.key === "ArrowLeft") this.previousImage();
      if (event.key === "ArrowRight") this.nextImage();
    });
  },

  init() {
    this.setupKeyboard();
    this.loadGallery();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  GreenScapeGallery.init();
});
