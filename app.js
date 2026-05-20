// Main Portfolio Controller

document.addEventListener("DOMContentLoaded", () => {
  // Initialize Application State
  const state = {
    lang: localStorage.getItem("portfolio-lang") || "ar", // Default to Arabic
    theme: localStorage.getItem("portfolio-theme") || "dark", // Default to Dark
    currentFilter: "all"
  };

  // Select DOM Elements
  const htmlEl = document.documentElement;
  const langToggleBtn = document.getElementById("lang-toggle");
  const themeToggleBtn = document.getElementById("theme-toggle");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  
  // Custom Cursor Elements
  const cursor = document.getElementById("custom-cursor");
  const cursorDot = document.getElementById("custom-cursor-dot");
  
  // Dynamic Containers
  const skillsContainer = document.getElementById("skills-container");
  const projectsContainer = document.getElementById("projects-container");
  
  // Modals
  const projectModal = document.getElementById("project-modal");
  const modalClose = document.getElementById("modal-close");
  
  // Forms
  const ideaForm = document.getElementById("idea-request-form");

  // Track Mouse Coordinates for Custom Cursor and Interactive Canvas
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0, isHovering: false };

  // --- LANGUAGE TRANSLATION ENGINE ---
  function applyLanguage() {
    state.lang = state.lang === "ar" ? "ar" : "en";
    localStorage.setItem("portfolio-lang", state.lang);
    
    // Update HTML Tag attributes
    htmlEl.setAttribute("lang", state.lang);
    htmlEl.setAttribute("dir", state.lang === "ar" ? "rtl" : "ltr");
    
    // Update button text
    langToggleBtn.querySelector("span").textContent = state.lang === "ar" ? "EN" : "عربي";
    
    // Update simple translations
    document.querySelectorAll("[data-trans]").forEach(el => {
      const translationKey = el.getAttribute("data-trans");
      const translationText = window.portfolioData.translations[state.lang][translationKey];
      if (translationText) {
        if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
          el.setAttribute("placeholder", translationText);
        } else if (el.tagName === "SELECT") {
          // Select requires updating options
        } else {
          el.textContent = translationText;
        }
      }
    });

    // Translate dynamic select placeholder and options
    const selectType = document.getElementById("project-type");
    if (selectType) {
      const trans = window.portfolioData.translations[state.lang];
      selectType.options[0].text = trans.ideaLabelTypeSelect;
      selectType.options[1].text = trans.ideaTypeSaaS;
      selectType.options[2].text = trans.ideaTypeEcom;
      selectType.options[3].text = trans.ideaTypeCustom;
      selectType.options[4].text = trans.ideaTypeOther;
    }

    // Translate Profile fields
    document.getElementById("profile-name").textContent = window.portfolioData.profile.name[state.lang];
    document.getElementById("profile-title").textContent = window.portfolioData.profile.title[state.lang];
    document.getElementById("profile-location").textContent = window.portfolioData.profile.location[state.lang];
    document.getElementById("footer-profile-name").textContent = window.portfolioData.profile.name[state.lang];
    
    // Re-render Dynamic Content
    renderSkills();
    renderProjects();
    
    // Apply Contact Information Actions
    setupContactActions();
  }

  // Language Toggle Event
  langToggleBtn.addEventListener("click", () => {
    state.lang = state.lang === "ar" ? "en" : "ar";
    applyLanguage();
  });

  // --- THEME ENGINE ---
  function applyTheme() {
    if (state.theme === "light") {
      htmlEl.classList.remove("dark");
      htmlEl.classList.add("light");
    } else {
      htmlEl.classList.remove("light");
      htmlEl.classList.add("dark");
    }
    localStorage.setItem("portfolio-theme", state.theme);
  }

  // Theme Toggle Event
  themeToggleBtn.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
  });

  // --- MOBILE NAVIGATION DRAWER ---
  mobileMenuBtn.addEventListener("click", () => {
    mobileMenu.classList.toggle("active");
    mobileMenuBtn.classList.toggle("active");
  });

  // Close Mobile Menu on Link Click
  document.querySelectorAll(".mobile-nav-links a").forEach(link => {
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("active");
      mobileMenuBtn.classList.remove("active");
    });
  });

  // --- DYNAMIC RENDERING ---
  
  // Render Skills
  function renderSkills() {
    skillsContainer.innerHTML = "";
    
    window.portfolioData.skills.forEach(category => {
      const card = document.createElement("div");
      card.className = "skills-category-card glass-card scroll-reveal";
      
      const glow = document.createElement("div");
      glow.className = "card-glow";
      card.appendChild(glow);
      
      const title = document.createElement("h3");
      title.className = "skills-category-title";
      title.textContent = category.category[state.lang];
      card.appendChild(title);
      
      const list = document.createElement("div");
      list.className = "skill-list";
      
      category.items.forEach(skill => {
        const item = document.createElement("div");
        item.className = "skill-item";
        
        const info = document.createElement("div");
        info.className = "skill-info";
        
        const name = document.createElement("span");
        name.className = "skill-name";
        name.textContent = skill.name;
        
        const percent = document.createElement("span");
        percent.textContent = `${skill.level}%`;
        
        info.appendChild(name);
        info.appendChild(percent);
        
        const barBg = document.createElement("div");
        barBg.className = "skill-bar-bg";
        
        const barFill = document.createElement("div");
        barFill.className = "skill-bar-fill";
        // Width is set to 0% and animated via IntersectionObserver
        barFill.setAttribute("data-level", `${skill.level}%`);
        
        barBg.appendChild(barFill);
        item.appendChild(info);
        item.appendChild(barBg);
        list.appendChild(item);
      });
      
      card.appendChild(list);
      skillsContainer.appendChild(card);
    });

    // Reinitalize Scroll Reveal and Card listeners for newly added cards
    initScrollReveal();
    initCardAnimations();
  }

  // Render Projects Grid
  function renderProjects() {
    projectsContainer.innerHTML = "";
    const filteredProjects = window.portfolioData.projects.filter(project => {
      if (state.currentFilter === "all") return true;
      return project.type === state.currentFilter;
    });

    filteredProjects.forEach(project => {
      const card = document.createElement("div");
      card.className = "project-card glass-card scroll-reveal";
      card.setAttribute("data-id", project.id);
      
      const glow = document.createElement("div");
      glow.className = "card-glow";
      card.appendChild(glow);

      // Thumbnail Section
      const thumb = document.createElement("div");
      thumb.className = "project-thumbnail";
      
      // Dynamic abstract visual container
      const art = document.createElement("div");
      art.className = "project-thumb-art";
      // We use styled background colors to ensure premium looks without waiting for image loading
      if (project.type === "saas") {
        art.style.background = "linear-gradient(135deg, #4c1d95, #1d4ed8)";
      } else if (project.type === "buy") {
        art.style.background = "linear-gradient(135deg, #1e1b4b, #155e75)";
      } else {
        art.style.background = "linear-gradient(135deg, #0f172a, #831843)";
      }
      
      // Inline visual grid overlay for premium depth
      const artGrid = document.createElement("div");
      artGrid.className = "visualizer-grid";
      art.appendChild(artGrid);

      // Badge
      const badge = document.createElement("span");
      badge.className = "project-badge";
      badge.textContent = project.badge[state.lang];
      
      thumb.appendChild(art);
      thumb.appendChild(badge);
      card.appendChild(thumb);

      // Card Information
      const infoBox = document.createElement("div");
      infoBox.className = "project-info-box";

      const title = document.createElement("h3");
      title.className = "project-card-title";
      title.textContent = project.title[state.lang];

      const desc = document.createElement("p");
      desc.className = "project-card-desc";
      desc.textContent = project.shortDesc[state.lang];

      const footer = document.createElement("div");
      footer.className = "project-card-footer";

      const price = document.createElement("span");
      price.className = "project-price";
      price.textContent = project.price[state.lang];

      const action = document.createElement("span");
      action.className = "project-card-action";
      
      const label = document.createElement("span");
      const trans = window.portfolioData.translations[state.lang];
      label.textContent = project.type === "saas" ? trans.projectCTASub : (project.type === "buy" ? trans.projectCTABuy : trans.projectCTAUse);
      
      const arrowIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      arrowIcon.setAttribute("viewBox", "0 0 24 24");
      arrowIcon.setAttribute("fill", "none");
      arrowIcon.setAttribute("stroke", "currentColor");
      arrowIcon.setAttribute("stroke-width", "2.5");
      arrowIcon.innerHTML = `<line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline>`;

      action.appendChild(label);
      action.appendChild(arrowIcon);

      footer.appendChild(price);
      footer.appendChild(action);

      infoBox.appendChild(title);
      infoBox.appendChild(desc);
      infoBox.appendChild(footer);
      card.appendChild(infoBox);

      // Open Modal on Card Click
      card.addEventListener("click", () => openProjectModal(project));
      
      projectsContainer.appendChild(card);
    });

    initScrollReveal();
    initCardAnimations();
  }

  // Filter Buttons Click Events
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      e.target.classList.add("active");
      state.currentFilter = e.target.getAttribute("data-filter");
      renderProjects();
    });
  });

  // --- DYNAMIC PROJECT MODAL ---
  function openProjectModal(project) {
    const trans = window.portfolioData.translations[state.lang];
    
    // Title & Descriptions
    document.getElementById("modal-project-title").textContent = project.title[state.lang];
    document.getElementById("modal-project-desc").textContent = project.longDesc[state.lang];
    document.getElementById("modal-project-price").textContent = project.price[state.lang];
    
    // Tag Badge
    const badgeTag = document.getElementById("modal-badge-tag");
    badgeTag.textContent = project.badge[state.lang];
    
    // Technologies Stack tags
    const stackContainer = document.getElementById("modal-project-stack");
    stackContainer.innerHTML = "";
    project.stack.forEach(tech => {
      const tag = document.createElement("span");
      tag.className = "modal-tag";
      tag.textContent = tech;
      stackContainer.appendChild(tag);
    });

    // Features List
    const featuresContainer = document.getElementById("modal-project-features");
    featuresContainer.innerHTML = "";
    project.features[state.lang].forEach(feat => {
      const li = document.createElement("li");
      li.textContent = feat;
      featuresContainer.appendChild(li);
    });

    // Set CTA Button logic
    const actionBtn = document.getElementById("modal-action-btn");
    const actionSpan = actionBtn.querySelector("span");
    const demoBtn = document.getElementById("modal-demo-btn");
    
    // Apply Magnetic Button styles
    actionBtn.classList.add("magnetic-btn");
    if (demoBtn) demoBtn.classList.add("magnetic-btn");
    
    // Configure Demo Button
    if (demoBtn) {
      if (project.demoUrl) {
        demoBtn.style.display = "inline-flex";
        demoBtn.href = project.demoUrl;
      } else {
        demoBtn.style.display = "none";
      }
    }
    
    if (project.type === "saas") {
      actionSpan.textContent = trans.projectCTASub;
      actionBtn.href = generateWhatsAppLink(
        state.lang === "ar" 
          ? `مرحباً مهندس علي، أرغب في الاشتراك بنظام إدارة صالة البلايستيشن: *${project.title.ar}* (${project.price.ar}). يرجى تزويدي بالتفاصيل.`
          : `Hello Ali, I am interested in subscribing to the PlayStation Lounge Manager: *${project.title.en}* (${project.price.en}). Please share more details.`
      );
      actionBtn.target = "_blank";
    } else if (project.type === "buy") {
      actionSpan.textContent = trans.projectCTABuy;
      actionBtn.href = generateWhatsAppLink(
        state.lang === "ar" 
          ? `مرحباً مهندس علي، أرغب في طلب خدمة برمجة نظام مخصص: *${project.title.ar}*. يرجى تزويدي بالتفاصيل وكيفية البدء.`
          : `Hello Ali, I would like to request a custom software development service for: *${project.title.en}*. How can we get started?`
      );
      actionBtn.target = "_blank";
    } else {
      actionSpan.textContent = trans.projectCTAUse;
      actionBtn.href = project.demoUrl || "#";
      if (project.demoUrl) {
        actionBtn.target = "_blank";
      } else {
        actionBtn.removeAttribute("target");
        actionBtn.addEventListener("click", (e) => {
          e.preventDefault();
          alert(state.lang === "ar" ? "سيتم فتح النسخة التجريبية الحية قريباً!" : "The live sandbox will launch shortly!");
        });
      }
    }

    // Modal Visual Art Style Match
    const placeholder = document.getElementById("modal-img-placeholder");
    if (project.type === "saas") {
      placeholder.style.background = "linear-gradient(135deg, #4c1d95, #1d4ed8)";
    } else if (project.type === "buy") {
      placeholder.style.background = "linear-gradient(135deg, #1e1b4b, #155e75)";
    } else {
      placeholder.style.background = "linear-gradient(135deg, #0f172a, #831843)";
    }

    // Open Animation
    projectModal.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    projectModal.classList.remove("active");
    document.body.style.overflow = "auto";
  }

  modalClose.addEventListener("click", closeProjectModal);
  
  // Close modal when clicking outside modal-card
  projectModal.addEventListener("click", (e) => {
    if (e.target === projectModal) {
      closeProjectModal();
    }
  });

  // --- CONTACT ACTIONS LINKS ---
  function setupContactActions() {
    const profile = window.portfolioData.profile;
    
    // WhatsApp direct link
    const waLink = document.getElementById("contact-whatsapp");
    waLink.href = `https://wa.me/${profile.whatsapp.replace('+', '')}`;
    
    // Email link
    const mailLink = document.getElementById("contact-email");
    mailLink.href = `mailto:${profile.email}?subject=Collaboration%20Inquiry`;
    
    // LinkedIn link
    const liLink = document.getElementById("contact-linkedin");
    liLink.href = profile.linkedin;
    
    // GitHub link
    const ghLink = document.getElementById("contact-github");
    ghLink.href = profile.github;
  }

  // Generate a WhatsApp API Link with custom encoded text
  function generateWhatsAppLink(text) {
    const phone = window.portfolioData.profile.whatsapp.replace('+', '');
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }

  // --- CUSTOM PROJECT REQUEST FORM ---
  ideaForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("client-name").value.trim();
    const contact = document.getElementById("client-contact").value.trim();
    const categoryVal = document.getElementById("project-type").value;
    const budget = document.getElementById("project-budget").value.trim() || "غير محدد / Undecided";
    const desc = document.getElementById("project-desc").value.trim();

    // Map Category Value to readable text
    const categoryMap = {
      saas: { en: "SaaS / Management System", ar: "نظام إدارة / SaaS" },
      ecommerce: { en: "E-Commerce", ar: "متجر إلكتروني" },
      custom: { en: "Custom Web Application", ar: "تطبيق ويب مخصص" },
      other: { en: "Other Idea", ar: "فكرة مخصصة أخرى" }
    };
    
    const categoryText = categoryMap[categoryVal] ? categoryMap[categoryVal][state.lang] : categoryVal;

    // Compose professional WhatsApp message
    let message = "";
    if (state.lang === "ar") {
      message = `*طلب مشروع مخصص جديد*\n\n`;
      message += `• *اسم العميل:* ${name}\n`;
      message += `• *وسيلة التواصل:* ${contact}\n`;
      message += `• *نوع المشروع:* ${categoryText}\n`;
      message += `• *الميزانية المقدرة:* $${budget}\n\n`;
      message += `• *تفاصيل الفكرة:*\n${desc}`;
    } else {
      message = `*New Custom Project Request*\n\n`;
      message += `• *Client Name:* ${name}\n`;
      message += `• *Contact Info:* ${contact}\n`;
      message += `• *Project Type:* ${categoryText}\n`;
      message += `• *Estimated Budget:* $${budget}\n\n`;
      message += `• *Project Description:*\n${desc}`;
    }

    // Launch WhatsApp
    const waUrl = generateWhatsAppLink(message);
    window.open(waUrl, "_blank");
    
    // Clear Form
    ideaForm.reset();
  });

  // --- HIGH-END ANIMATION SUITE ---

  // 1. Staggered Scroll Reveal System (using IntersectionObserver)
  let revealObserver;
  function initScrollReveal() {
    const revealElements = document.querySelectorAll(".scroll-reveal");
    
    if (revealObserver) revealObserver.disconnect();
    
    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          
          // If it is a skills card, animate the skill bar fills inside it
          if (entry.target.classList.contains("skills-category-card")) {
            entry.target.querySelectorAll(".skill-bar-fill").forEach(bar => {
              const level = bar.getAttribute("data-level");
              bar.style.width = level;
            });
          }
          
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach(el => revealObserver.observe(el));
  }

  // 2. Custom Magnetic Cursor Positioning (with frame interpolation)
  function initCustomCursor() {
    document.addEventListener("mousemove", (e) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
    });

    // Update positions smoothly
    function updateCursor() {
      // Linear interpolation (lerp)
      const easeOuter = 0.12;
      const easeInner = 0.35;
      
      // Calculate current cursor coordinate state
      const currOuterX = parseFloat(cursor.style.left) || 0;
      const currOuterY = parseFloat(cursor.style.top) || 0;
      const currInnerX = parseFloat(cursorDot.style.left) || 0;
      const currInnerY = parseFloat(cursorDot.style.top) || 0;
      
      const newOuterX = currOuterX + (mouse.targetX - currOuterX) * easeOuter;
      const newOuterY = currOuterY + (mouse.targetY - currOuterY) * easeOuter;
      const newInnerX = currInnerX + (mouse.targetX - currInnerX) * easeInner;
      const newInnerY = currInnerY + (mouse.targetY - currInnerY) * easeInner;

      cursor.style.left = `${newOuterX}px`;
      cursor.style.top = `${newOuterY}px`;
      
      cursorDot.style.left = `${newInnerX}px`;
      cursorDot.style.top = `${newInnerY}px`;

      requestAnimationFrame(updateCursor);
    }
    
    requestAnimationFrame(updateCursor);

    // Dynamic Hover states trigger
    const hoverSelector = "a, button, .project-card, .contact-card, .filter-btn, input, textarea, select";
    
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(hoverSelector)) {
        cursor.classList.add("hovering");
        cursorDot.classList.add("hovering");
      }
    });

    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(hoverSelector)) {
        cursor.classList.remove("hovering");
        cursorDot.classList.remove("hovering");
      }
    });
  }

  // 3. 3D Tilt-to-Mouse Card Effects & Card Glow Track
  function initCardAnimations() {
    const cards = document.querySelectorAll(".project-card, .skills-category-card, .about-card, .idea-form");
    
    cards.forEach(card => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        
        // Calculate relative coordinates (X, Y)
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Update variables for CSS radial gradient card glow
        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);
        
        // Calculate 3D tilt angles
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        // Tilt limit: 12 degrees
        const tiltX = ((centerY - y) / centerY) * 10;
        const tiltY = ((x - centerX) / centerX) * 10;
        
        card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.015, 1.015, 1.015)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
      });
    });
  }

  // 4. Magnetic CTA Buttons
  function initMagneticButtons() {
    const magneticBtns = document.querySelectorAll(".magnetic-btn");
    
    magneticBtns.forEach(btn => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        // Calculate delta vector
        const deltaX = e.clientX - centerX;
        const deltaY = e.clientY - centerY;
        
        // Move button up to 15px towards mouse
        const moveX = deltaX * 0.35;
        const moveY = deltaY * 0.35;
        
        btn.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) scale(1.02)`;
      });
      
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "translate3d(0, 0, 0) scale(1)";
      });
    });
  }

  // 5. High-Performance HTML5 Canvas Constellation System
  function initCanvasParticles() {
    const canvas = document.getElementById("particle-canvas");
    const ctx = canvas.getContext("2d");
    
    let particlesArray = [];
    let particleCount = 70;
    
    // Set High-DPI Resolution
    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      
      if (window.innerWidth < 768) {
        particleCount = 35; // Reduce count on mobile to optimize performance
      } else {
        particleCount = 80;
      }
      createParticles();
    }
    
    window.addEventListener("resize", resizeCanvas);
    
    // Particle Blueprints
    class Particle {
      constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 2 + 1;
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = (Math.random() * 30) + 15;
        this.speedX = Math.random() * 0.8 - 0.4;
        this.speedY = Math.random() * 0.8 - 0.4;
      }
      
      update() {
        // Normal floating translation
        this.x += this.speedX;
        this.y += this.speedY;
        
        // Bounce on boundaries
        if (this.x < 0 || this.x > canvas.width) this.speedX = -this.speedX;
        if (this.y < 0 || this.y > canvas.height) this.speedY = -this.speedY;
        
        // Attraction force based on cursor mouse proximity
        const dx = mouse.targetX - this.x;
        const dy = mouse.targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // If mouse is within 180px radius
        if (distance < 180 && window.innerWidth > 1024) {
          const force = (180 - distance) / 180;
          this.x += (dx / distance) * force * 1.5;
          this.y += (dy / distance) * force * 1.5;
        }
      }
      
      draw() {
        // Draw circles
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        
        // Set particle color based on active theme
        if (state.theme === "dark") {
          ctx.fillStyle = "rgba(6, 182, 212, 0.4)"; // Cyan translucent
        } else {
          ctx.fillStyle = "rgba(109, 40, 217, 0.25)"; // Indigo translucent
        }
        ctx.fill();
      }
    }
    
    function createParticles() {
      particlesArray = [];
      for (let i = 0; i < particleCount; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        particlesArray.push(new Particle(x, y));
      }
    }
    
    // Draw connecting paths between particles
    function connectParticles() {
      let maxDist = 120;
      
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          const dx = particlesArray[a].x - particlesArray[b].x;
          const dy = particlesArray[a].y - particlesArray[b].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < maxDist) {
            const alpha = (1 - (dist / maxDist)) * 0.12;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            
            // Set link color matching theme
            if (state.theme === "dark") {
              ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
            } else {
              ctx.strokeStyle = `rgba(109, 40, 217, ${alpha})`;
            }
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    }
    
    // Animation Rendering Loop
    function animateCanvas() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
      }
      
      connectParticles();
      requestAnimationFrame(animateCanvas);
    }
    
    // Launch Canvas Engine
    resizeCanvas();
    animateCanvas();
  }

  // --- INITIALIZE ALL ---
  function initAll() {
    // 1. Detect and set theme (default dark)
    const savedTheme = localStorage.getItem("portfolio-theme");
    if (savedTheme) {
      state.theme = savedTheme;
    }
    applyTheme();

    // 2. Set current year in footer
    const currentYearSpan = document.getElementById("current-year");
    if (currentYearSpan) {
      currentYearSpan.textContent = new Date().getFullYear();
    }

    // 3. Detect and apply language translations
    const savedLang = localStorage.getItem("portfolio-lang");
    if (savedLang) {
      state.lang = savedLang;
    }
    applyLanguage(); // This calls renderSkills(), renderProjects() and setupContactActions()

    // 4. Initialize animation modules
    initCustomCursor();
    initCanvasParticles();
    initMagneticButtons();
  }

  // Run Startup
  initAll();
});
