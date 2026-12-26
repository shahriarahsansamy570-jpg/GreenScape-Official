
/* ==========================================
   GREEN SCAPE - AUTOMATIC GALLERY SYSTEM
   ========================================== */

const GreenScapeGallery = {

  owner: "shahriarahsansamy570-jpg",
  repository: "GreenScape-Official",

  // Main image folder
  rootFolder: "images/world/forest",

  // My Photography folder
  personalFolder: "images/My Photography",

  // Supported image formats
  imageFormats: /\.(jpg|jpeg|png|webp|gif)$/i,

  // Available categories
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
    "waterfall"
  ],

  // Load gallery automatically
  async load() {

    const gallery = document.querySelector(
      "[data-gallery-category]"
    );

    if (!gallery) return;

    const category = gallery.dataset.galleryCategory;

    let folderPath;

    if (category === "my-photography") {

      folderPath = this.personalFolder;

    } else if (this.categories.includes(category)) {

      folderPath = `${this.rootFolder}/${category}`;

    } else {

      gallery.innerHTML =
        '<p class="message">Invalid gallery category.</p>';

      return;
    }

    gallery.innerHTML =
      '<p class="message">Loading nature photographs...</p>';

    try {

      // Encode GitHub folder path
      const encodedPath = folderPath
        .split("/")
        .map(part => encodeURIComponent(part))
        .join("/");

      // GitHub API URL
      const apiURL =
        `https://api.github.com/repos/${this.owner}/${this.repository}/contents/${encodedPath}`;

      const response = await fetch(apiURL, {
        headers: {
          Accept: "application/vnd.github+json"
        }
      });

      if (!response.ok) {
        throw new Error(
          `GitHub API error: ${response.status}`
        );
      }

      const files = await response.json();

      if (!Array.isArray(files)) {
        throw new Error("Invalid folder response.");
      }

      // Find all image files
      const images = files
        .filter(file =>
          file.type === "file" &&
          this.imageFormats.test(file.name)
        )
        .sort((a, b) =>
          a.name.localeCompare(b.name)
        );

      gallery.innerHTML = "";

      if (images.length === 0) {

        gallery.innerHTML =
          '<p class="message">No photographs found in this category yet.</p>';

        return;
      }

      // Display images automatically
      images.forEach(file => {

        const card = document.createElement("div");
        card.className = "photo-card";

        const image = document.createElement("img");

        image.src = file.download_url;
        image.alt = file.name;
        image.loading = "lazy";

        const caption = document.createElement("p");
        caption.textContent = file.name;

        card.appendChild(image);
        card.appendChild(caption);

        // Open image in lightbox
        card.addEventListener("click", () => {

          const lightbox =
            document.getElementById("lightbox");

          const largeImage =
            document.getElementById("largeImage");

          if (lightbox && largeImage) {

            largeImage.src = file.download_url;
            lightbox.style.display = "flex";

          } else {

            window.open(
              file.download_url,
              "_blank",
              "noopener"
            );

          }

        });

        gallery.appendChild(card);

      });

    } catch (error) {

      console.error("GreenScape Gallery:", error);

      gallery.innerHTML =
        '<p class="message">Unable to load photographs. Please check the folder name, repository settings or GitHub API limit.</p>';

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

  }

  GreenScapeGallery.load();

});
