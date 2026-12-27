
/* ==========================================
   GREEN SCAPE - JSON BASED GALLERY SYSTEM
   ========================================== */

const GreenScapeGallery = {

  owner: "shahriari...".replace("...", "ahsansamy570-jpg"),
  repository: "GreenScape-Official",

  // GitHub Pages image location
  siteBase:
    "https://shahriari...".replace("...", "ahsansamy570-jpg") +
    ".github.io/GreenScape-Official",

  // Main image folder
  rootFolder: "images/world/forest",

  // My Photography folder
  personalFolder: "images/My Photography",

  // Supported image formats
  imageFormats: /\.(jpg|jpeg|png|webp|gif)$/i,

  // All gallery categories
  categories: [
    "animals",
    "birds",
    "flowers",
    "forest",
    "green-fields",
    "mountains",
    "night-sky",
    "rivers",
    "sea-beach",
    "sunset",
    "waterfall",
    "my-photography"
  ],

  // Encode folder and file names safely
  encodePath(path) {
    return path
      .split("/")
      .map(part => encodeURIComponent(part))
      .join("/");
  },

  // Load gallery data from JSON
  async load() {

    const gallery = document.querySelector(
      "[data-gallery-category]"
    );

    if (!gallery) return;

    const category = gallery.dataset.galleryCategory;

    if (!this.categories.includes(category)) {
      gallery.innerHTML =
        '<p class="message">Invalid gallery category.</p>';
      return;
    }

    gallery.innerHTML =
      '<p class="message">Loading nature photographs...</p>';

    try {

      // Load central gallery data
      const response = await fetch(
        "./gallery-data.json",
        { cache: "no-cache" }
      );

      if (!response.ok) {
        throw new Error("Gallery data could not be loaded.");
      }

      const data = await response.json();

      const filenames = data[category];

      if (!Array.isArray(filenames)) {
        throw new Error("Category data not found.");
      }

      // Select the correct image folder
      const folderPath =
        category === "my-photography"
          ? this.personalFolder
          : `${this.rootFolder}/${category}`;

      gallery.innerHTML = "";

      const imageNames = filenames
        .filter(name =>
          typeof name === "string" &&
          this.imageFormats.test(name)
        );

      if (imageNames.length === 0) {
        gallery.innerHTML =
          '<p class="message">No photographs found in this category yet.</p>';
        return;
      }

      // Display images
      imageNames.forEach(fileName => {

        const card = document.createElement("div");
        card.className = "photo-card";

        const image = document.createElement("img");

        const imagePath =
          `${folderPath}/${fileName}`;

        const imageURL =
          `${this.siteBase}/${this.encodePath(imagePath)}`;

        image.src = imageURL;
        image.alt = fileName;
        image.loading = "lazy";

        const caption = document.createElement("p");
        caption.textContent = fileName;

        card.appendChild(image);
        card.appendChild(caption);

        // Remove missing images instead of showing broken images
        image.onerror = () => {
          card.remove();

          if (!gallery.querySelector(".photo-card")) {
            gallery.innerHTML =
              '<p class="message">No available photographs found in this category yet.</p>';
          }
        };

        // Open image in lightbox
        card.addEventListener("click", () => {

          if (!image.complete || !image.naturalWidth) return;

          const lightbox =
            document.getElementById("lightbox");

          const largeImage =
            document.getElementById("largeImage");

          if (lightbox && largeImage) {

            largeImage.src = imageURL;
            lightbox.style.display = "flex";

          } else {

            window.open(
              imageURL,
              "_blank",
              "noopener"
            );

          }

        });

        gallery.appendChild(card);

      });

    } catch (error) {

      console.error("Green Scape Gallery:", error);

      gallery.innerHTML =
        '<p class="message">Unable to load photographs. Please check gallery-data.json and your internet connection.</p>';

    }

  }

};


// Close image lightbox
document.addEventListener("DOMContentLoaded", () => {

  const lightbox =
    document.getElementById("lightbox");

  const closeButton =
    document.getElementById("closeLightbox");

  if (closeButton && lightbox) {

    closeButton.addEventListener("click", () => {
      lightbox.style.display = "none";
    });

    lightbox.addEventListener("click", event => {

      if (event.target === lightbox) {
        lightbox.style.display = "none";
      }

    });

    // Close lightbox with Escape key
    document.addEventListener("keydown", event => {

      if (event.key === "Escape") {
        lightbox.style.display = "none";
      }

    });

  }

  GreenScapeGallery.load();

});
