document.addEventListener("DOMContentLoaded", () => {
  const element = document.getElementById("sansh-book");
  const previous = document.getElementById("sansh-book-prev");
  const next = document.getElementById("sansh-book-next");
  const status = document.getElementById("sansh-book-status");

  if (!element || !window.St?.PageFlip) return;

  const pages = [
    "/assets/images/brochure/01-couverture.webp",
    "/assets/images/brochure/02-interieur-gauche.webp",
    "/assets/images/brochure/03-interieur-droit.webp",
    "/assets/images/brochure/04-dos.webp"
  ];

  const book = new St.PageFlip(element, {
    width: 400,
    height: 566,
    size: "stretch",
    minWidth: 200,
    maxWidth: 400,
    minHeight: 283,
    maxHeight: 566,
    showCover: true,
    usePortrait: true,
    drawShadow: true,
    maxShadowOpacity: 0.45,
    flippingTime: 850,
    mobileScrollSupport: true
  });

  function updateControls() {
    const current = book.getCurrentPageIndex();
    previous.disabled = current === 0;
    next.disabled = current >= pages.length - 1;

    status.textContent =
      current === 0 ? "Couverture" :
      current === 1 || current === 2 ? "Pages intérieures" :
      "Dernière page";
  }

  book.on("flip", updateControls);
  const sheets = pages.map((src, index) => {
    const sheet = document.createElement("div");
    sheet.className = "sansh-book-sheet";

    if (index === 0 || index === pages.length - 1) {
      sheet.dataset.density = "hard";
    }

    const img = document.createElement("img");
    img.src = src;
    img.alt = [
      "Couverture de la brochure SANSH",
      "Page intérieure gauche de la brochure SANSH",
      "Page intérieure droite de la brochure SANSH",
      "Dos de la brochure SANSH"
    ][index];

    img.draggable = false;
    sheet.appendChild(img);
    element.appendChild(sheet);
    return sheet;
  });

  book.loadFromHTML(sheets);

  previous.addEventListener("click", () => book.flipPrev());
  next.addEventListener("click", () => book.flipNext());

  updateControls();
});
