// script.js - module
const recipes = [
  {
    id: "lasagna",
    title: "Classic Lasagna",
    img: "assets/img/lasagna.jpg",
    desc: "A comforting layered pasta bake with rich meat sauce and creamy béchamel.",
    ingredients: ["400g lasagna sheets","500g minced beef","1 onion, chopped","2 garlic cloves","700ml passata","200g mozzarella","Salt & pepper"],
    steps: ["Preheat oven to 190°C.","Prepare the meat sauce: sauté onion, garlic, brown beef, add passata and simmer.","Layer pasta, sauce and cheese in a baking dish.","Bake 35-40 minutes until golden.","Rest 10 minutes and serve."],
    rating: 0
  },
  {
    id: "chicken-curry",
    title: "Chicken Curry",
    img: "assets/img/chicken-curry.jpg",
    desc: "A fragrant, warming curry with tender chicken pieces and soulful spices.",
    ingredients: ["600g chicken pieces","2 onions","2 tbsp curry powder","400ml coconut milk","2 tomatoes","Salt"],
    steps: ["Sear chicken and set aside.","Fry onions until golden, add curry powder.","Return chicken, add tomatoes and coconut milk, simmer 20 minutes.","Adjust seasoning and serve with rice."],
    rating: 0
  },
  {
    id: "pancakes",
    title: "Fluffy Pancakes",
    img: "assets/img/pancakes.jpg",
    desc: "Light and fluffy pancakes — perfect for weekend breakfasts with syrup.",
    ingredients: ["200g plain flour","2 tbsp sugar","2 eggs","300ml milk","1 tsp baking powder","Butter for frying"],
    steps: ["Mix dry ingredients, whisk in eggs and milk.","Heat pan, melt butter.","Pour batter and cook until bubbles form, flip and finish.","Serve warm with toppings."],
    rating: 0
  }
];

// --- Utilities
const $ = sel => document.querySelector(sel);
const cardsEl = $("#cards");
const searchEl = $("#search");
const modal = $("#modal");
const modalContent = $("#modalContent");
const closeModal = $("#closeModal");

function loadRatings(){
  try{
    const saved = JSON.parse(localStorage.getItem("odin-ratings") || "{}");
    recipes.forEach(r=>{ if(saved[r.id]) r.rating = saved[r.id]; });
  }catch(e){console.warn("Ratings load failed",e)}
}

function saveRatings(){
  const obj = {};
  recipes.forEach(r=> obj[r.id]=r.rating);
  localStorage.setItem("odin-ratings", JSON.stringify(obj));
}

// --- Render card list
function starHTML(id, rating = 0){
  let html = '<div class="stars" data-id="'+id+'">';
  for(let i=1;i<=5;i++){
    html += `<button aria-label="Rate ${i} stars" data-star="${i}" class="star-btn">${ i <= rating ? "★" : "☆" }</button>`;
  }
  html += '</div>';
  return html;
}

function renderCards(filter=""){
  cardsEl.innerHTML = "";
  const q = filter.trim().toLowerCase();
  const filtered = recipes.filter(r => {
    if(!q) return true;
    if(r.title.toLowerCase().includes(q)) return true;
    if(r.ingredients.join(" ").toLowerCase().includes(q)) return true;
    return false;
  });
  if(filtered.length===0){
    cardsEl.innerHTML = `<p class="muted">No recipes found for "<strong>${q}</strong>"</p>`;
    return;
  }
  filtered.forEach(r => {
    const card = document.createElement("div");
    card.className = "card";
    card.tabIndex = 0;
    card.innerHTML = `<img src="${r.img}" alt="${r.title} photo"><div class="card-body">
      <h3 class="card-title">${r.title}</h3>
      <p class="card-sub">${r.desc}</p>
      <div class="card-meta">
        <a class="btn" href="recipes/${r.id}.html" target="_blank" rel="noopener">Open Page</a>
        ${starHTML(r.id, r.rating)}
      </div></div>`;
    card.addEventListener("click", e => { if(e.target.classList.contains('star-btn')) return; openModal(r.id); });
    card.addEventListener("keydown", e=>{ if(e.key==="Enter") openModal(r.id) });
    cardsEl.appendChild(card);
  });
}

// --- Modal
function openModal(id){
  const r = recipes.find(x=>x.id===id);
  if(!r) return;
  modalContent.innerHTML = `
    <h2>${r.title}</h2>
    <img src="${r.img}" alt="${r.title}">
    <p class="muted">${r.desc}</p>
    <div class="recipe-meta">
      <div>${starHTML(r.id, r.rating)}</div>
      <div class="meta-actions">
        <button id="printBtn" class="btn btn-ghost">🖨 Print Recipe</button>
        <a class="btn" href="recipes/${r.id}.html" target="_blank" rel="noopener">Open full page</a>
      </div>
    </div>
    <h3>Ingredients</h3><ul>${r.ingredients.map(i=>`<li>${i}</li>`).join("")}</ul>
    <h3>Steps</h3><ol>${r.steps.map(s=>`<li>${s}</li>`).join("")}</ol>
  `;
  // set aria and show
  modal.setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
  // attach print handler and rating buttons
  $("#printBtn").addEventListener("click", ()=>{
    // create printable window
    const printable = modalContent.cloneNode(true);
    printable.classList.add("printable");
    const win = window.open("", "_blank", "noopener");
    win.document.write(`<html><head><title>${r.title} - Print</title><link rel="stylesheet" href="../styles.css"></head><body>${printable.outerHTML}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(()=>win.print(), 400);
  });
  attachRatingHandlers();
}

function closeModalFn(){
  modal.setAttribute("aria-hidden","true");
  document.body.style.overflow="";
}

closeModal.addEventListener("click", closeModalFn);
modal.addEventListener("click", (e)=>{ if(e.target===modal) closeModalFn(); });
document.addEventListener("keydown", (e)=>{ if(e.key==="Escape") closeModalFn(); });

// Rating interaction (delegated)
function attachRatingHandlers(){
  document.querySelectorAll(".stars").forEach(st => {
    st.querySelectorAll(".star-btn").forEach(btn => {
      btn.onclick = (ev)=>{
        ev.stopPropagation();
        const star = Number(btn.dataset.star);
        const id = st.dataset.id;
        const r = recipes.find(x=>x.id===id);
        if(!r) return;
        r.rating = (r.rating === star) ? 0 : star; // toggle if same star clicked
        saveRatings();
        renderCards(searchEl.value);
        // update modal star visuals too
        const modalStars = modalContent.querySelector(".stars");
        if(modalStars && modalStars.dataset.id===id){
          // re-render modal stars
          modalStars.innerHTML = "";
          for(let i=1;i<=5;i++){
            modalStars.innerHTML += `<button aria-label="Rate ${i} stars" data-star="${i}" class="star-btn">${ i <= r.rating ? "★" : "☆" }</button>`;
          }
          attachRatingHandlers();
        }
      };
    });
  });
}

// --- Init
loadRatings();
renderCards("");

searchEl.addEventListener("input", e => renderCards(e.target.value));

// Service worker registration (optional PWA support)
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js').catch(()=>{/*no-op*/});
}
