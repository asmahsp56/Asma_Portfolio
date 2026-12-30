(function () {
  const config = window.portfolioAssistantConfig || {};
  const endpoint = typeof config.endpoint === 'string' ? config.endpoint.trim() : '';
  const liveMode = endpoint.length > 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const portfolioContext = {
    education: 'Asma Ahmad holds a BS in Computer Science from the University of the Punjab, Lahore. A graduation year is not listed.',
    skills: 'Programming: Python, C, C++, C#, Kotlin. AI/ML: Artificial Intelligence, Machine Learning, Deep Learning, TensorFlow, PyTorch, Scikit-learn, Pandas. Computer Vision: Computer Vision, OpenCV, YOLOv8, OCR, Image Processing. Web & Application Development: HTML5, CSS3, JavaScript, Flask, APIs, REST APIs, Web Applications, Mobile Applications, Enterprise Application Development, Android Studio, Unity, XR Interaction Development, AR/VR Development. Generative AI & NLP: Generative AI, Natural Language Processing, Large Language Models, Transformers, Hugging Face, RAG, AI Agents, Google FLAN-T5. Databases & Development Tools: SQL, MySQL, MongoDB, Git, GitHub, Postman, VS Code, PyCharm.',
    research: 'Established interests include Artificial Intelligence, Machine Learning, Computer Vision, Industrial Defect Detection, and Intelligent Systems. Exploratory directions include lightweight and embedded vision, visual localization, 3D spatial intelligence, and multimodal fusion; these are interests, not completed research.',
    projects: [
      'JS Feeds & Fodders Business Website: live website for a veterinary-led livestock nutrition business in Hasilpur, featuring product browsing, inquiries, online ordering, cart and checkout, order tracking, and WhatsApp ordering. The business describes Pakistan-wide supply and UAE export availability.',
      'Smart Study Assistant: Flask educational app that summarizes study material, generates MCQs, and provides AI-assisted career guidance using Google FLAN-T5.',
      'Smart Navigation System for Visually Impaired: a collaborative Final Year Project for an Android app combining GPS guidance, YOLOv8-based object detection, TensorFlow Lite, OpenCV, and voice guidance. The portfolio does not enumerate Asma’s individual tasks.',
      'Handwritten Text Detection: Python, OpenCV, EasyOCR, and Flask application for extracting handwritten text from images.',
      'Weather Forecast Application: Flask application using OpenWeather API for current weather data.',
      'Expense Tracker Mobile App: Kotlin/Android application with SQLite for recording expenses and reviewing spending.',
      'Iris Flower Classification: Scikit-learn supervised classification project using the Iris dataset.',
      'Additional Android applications include Sports Registration System, Daily Quotes App, Text Detection App, and UI/UX practice projects.'
    ],
    contact: 'Email: asmaahmadcsf22@gmail.com. LinkedIn: linkedin.com/in/asma-ahmad-cs. GitHub: github.com/asmahsp56. WhatsApp: wa.me/923202630070.',
    experience: 'The portfolio documents project-based development in AI, machine learning, computer vision, Android, and web applications. It does not list professional employment, awards, or certifications.'
  };
  const demoAnswers = [
    {
      match: /smart\s*navigation|navigation|visually|obstacle|yolo/i,
      reply: 'Smart Navigation is an Android assistive application for visually impaired users. It uses YOLOv8 and TensorFlow Lite for real-time obstacle detection, with OpenCV and voice guidance.'
    },
    {
      match: /study assistant|study|flan|summari|quiz|mcq|career guidance/i,
      reply: 'Smart Study Assistant is a Flask educational application that summarizes study material, generates multiple-choice questions, and offers AI-assisted career guidance using Google FLAN-T5.'
    },
    {
      match: /handwritten|text detection|ocr|easyocr/i,
      reply: 'Handwritten Text Detection is a Python application using OpenCV, EasyOCR, and Flask to process images and extract handwritten text.'
    },
    {
      match: /weather|openweather/i,
      reply: 'The Weather Forecast Application is a Flask project that uses the OpenWeather API to show weather information such as temperature, humidity, and wind.'
    },
    {
      match: /expense|spending|finance/i,
      reply: 'The Expense Tracker is an Android application built with Kotlin and SQLite for recording income and expenses, organizing transactions, and viewing summaries.'
    },
    {
      match: /iris|classification|scikit/i,
      reply: 'Iris Flower Classification is a supervised machine-learning project using the Iris dataset, Scikit-learn, and Pandas.'
    },
    {
      match: /js feeds|js silage|wanda factory|fodder|livestock nutrition business|business website/i,
      reply: 'JS Feeds & Fodders Business Website is a live site for a veterinary-led livestock nutrition business based in Hasilpur. It presents silage, hay, wanda, and mineral products, farm consultancy, product inquiries, online ordering, cart and checkout, order tracking, and WhatsApp ordering. The business describes Pakistan-wide supply and UAE export availability. Live website: https://drabdulbasitjs.com/ Source code: https://github.com/asmahsp56/JS-Silage-and-Wanda-factory-hasilpur'
    },
    {
      match: /resume analyzer|resume analyser/i,
      reply: 'I could not find an AI Resume Analyzer in the current portfolio files, so I do not have verified project details to share. If this is one of Asma’s projects, its repository or accurate description can be added to the portfolio.'
    },
    {
      match: /project|portfolio|work|built|made/i,
      reply: portfolioContext.projects.join('\n\n')
    },
    {
      match: /research|interest|industrial|defect|vision/i,
      reply: portfolioContext.research
    },
    {
      match: /skill|technology|tech stack|tools|programming/i,
      reply: portfolioContext.skills
    },
    {
      match: /education|degree|graduate|university|study background/i,
      reply: portfolioContext.education
    },
    {
      match: /experience|achievement|award|job|employment|certification/i,
      reply: 'The portfolio documents hands-on project work, but does not list professional employment, awards, or certifications.'
    },
    {
      match: /contact|email|reach|linkedin|whatsapp/i,
      reply: portfolioContext.contact
    },
    {
      match: /^(hi|hello|hey|good morning|good evening)\b/i,
      reply: 'Hello! I can help you explore Asma’s projects, skills, research interests, education, or contact details. This is the portfolio-grounded demo assistant.'
    }
  ];

  const root = document.createElement('aside');
  root.className = 'portfolio-assistant';
  root.innerHTML = `
    <button class="assistant-launcher" type="button" aria-label="Open portfolio assistant" aria-haspopup="dialog" aria-expanded="false">
      <span class="assistant-launcher-orbit" aria-hidden="true"></span>
      <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i>
      <span class="assistant-launcher-ping" aria-hidden="true"></span>
    </button>
    <section class="assistant-panel" role="dialog" aria-labelledby="assistant-title" aria-hidden="true" hidden>
      <header class="assistant-header">
        <span class="assistant-avatar" aria-hidden="true"><i class="fa-solid fa-atom"></i></span>
        <div class="assistant-heading">
          <h2 id="assistant-title">The museum library · Asma’s guide</h2>
          <p class="assistant-status"></p>
        </div>
        <button class="assistant-close" type="button" aria-label="Close assistant">×</button>
      </header>
      <div class="assistant-messages" role="log" aria-live="polite" aria-relevant="additions text"></div>
      <div class="assistant-suggestions" aria-label="Suggested questions">
        <button type="button">Tell me about Asma’s projects.</button>
        <button type="button">What are her research interests?</button>
        <button type="button">Explain Smart Navigation.</button>
        <button type="button">How can I contact her?</button>
      </div>
      <form class="assistant-form">
        <label class="sr-only" for="assistant-question">Ask about Asma’s portfolio</label>
        <input id="assistant-question" name="question" type="text" maxlength="800" placeholder="Ask about projects, skills…" autocomplete="off" required>
        <button type="submit" aria-label="Send question"><i class="fa-solid fa-arrow-up" aria-hidden="true"></i></button>
      </form>
      <p class="assistant-footnote"></p>
    </section>
  `;
  document.body.appendChild(root);

  const launcher = root.querySelector('.assistant-launcher');
  const panel = root.querySelector('.assistant-panel');
  const closeButton = root.querySelector('.assistant-close');
  const messageList = root.querySelector('.assistant-messages');
  const form = root.querySelector('.assistant-form');
  const input = root.querySelector('#assistant-question');
  const sendButton = form.querySelector('button');
  const suggestions = [...root.querySelectorAll('.assistant-suggestions button')];
  const history = [];
  root.querySelector('.assistant-status').textContent = liveMode
    ? 'LIVE ENDPOINT · CONFIGURED'
    : 'DEMO MODE · NO AI API CONFIGURED';
  root.querySelector('.assistant-footnote').textContent = liveMode
    ? 'Live mode sends your question to the configured endpoint.'
    : 'Grounded demo answers from portfolio details. No message is sent.';

  function setOpen(open) {
    panel.hidden = !open;
    panel.setAttribute('aria-hidden', String(!open));
    launcher.setAttribute('aria-expanded', String(open));
    launcher.setAttribute('aria-label', open ? 'Close portfolio assistant' : 'Open portfolio assistant');
    if (open) input.focus();
    else launcher.focus();
  }

  function addMessage(role, text, animate) {
    const message = document.createElement('div');
    message.className = `assistant-message assistant-message-${role}`;
    const content = document.createElement('p');
    message.appendChild(content);
    messageList.appendChild(message);
    if (!animate || reducedMotion) {
      content.textContent = text;
      messageList.scrollTop = messageList.scrollHeight;
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      let index = 0;
      const timer = window.setInterval(() => {
        index = Math.min(index + 3, text.length);
        content.textContent = text.slice(0, index);
        messageList.scrollTop = messageList.scrollHeight;
        if (index >= text.length) {
          window.clearInterval(timer);
          resolve();
        }
      }, 12);
    });
  }

  function findDemoAnswer(question) {
    const entry = demoAnswers.find((answer) => answer.match.test(question));
    return entry
      ? entry.reply
      : 'I’m in portfolio-grounded demo mode, so I can answer questions about Asma’s listed projects, skills, research interests, education, and contact details. Try one of the suggested questions below.';
  }

  async function askLiveEndpoint(question) {
    const abortController = new AbortController();
    const timeout = window.setTimeout(() => abortController.abort(), 20000);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: question,
          history: history.slice(-8),
          context: portfolioContext
        }),
        signal: abortController.signal
      });
      if (!response.ok) throw new Error(`Assistant endpoint returned HTTP ${response.status}.`);
      const payload = await response.json();
      if (!payload || typeof payload.reply !== 'string' || !payload.reply.trim()) {
        throw new Error('Assistant endpoint response must contain a non-empty "reply" string.');
      }
      return payload.reply.trim();
    } finally {
      window.clearTimeout(timeout);
    }
  }

  async function handleQuestion(question) {
    addMessage('user', question, false);
    history.push({ role: 'user', content: question });
    form.setAttribute('aria-busy', 'true');
    input.disabled = true;
    sendButton.disabled = true;
    suggestions.forEach((button) => { button.disabled = true; });
    const typing = document.createElement('div');
    typing.className = 'assistant-typing';
    typing.setAttribute('aria-label', 'Assistant is thinking');
    typing.innerHTML = '<span></span><span></span><span></span>';
    messageList.appendChild(typing);
    messageList.scrollTop = messageList.scrollHeight;

    let reply;
    try {
      reply = liveMode
        ? await askLiveEndpoint(question)
        : findDemoAnswer(question);
    } catch (error) {
      console.error('Portfolio assistant request failed.', error);
      reply = 'The configured live assistant could not answer right now. Please try again later or use the email and social links on this page.';
    }
    typing.remove();
    await addMessage('assistant', reply, true);
    history.push({ role: 'assistant', content: reply });
    if (history.length > 12) history.splice(0, history.length - 12);
    form.removeAttribute('aria-busy');
    input.disabled = false;
    sendButton.disabled = false;
    suggestions.forEach((button) => { button.disabled = false; });
    input.focus();
  }

  launcher.addEventListener('click', () => setOpen(panel.hidden));
  closeButton.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) setOpen(false);
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || form.getAttribute('aria-busy') === 'true') return;
    input.value = '';
    handleQuestion(question);
  });
  suggestions.forEach((button) => {
    button.addEventListener('click', () => {
      if (form.getAttribute('aria-busy') !== 'true') handleQuestion(button.textContent.trim());
    });
  });

  addMessage(
    'assistant',
    liveMode
      ? 'Hi. I can help you explore Asma’s projects, skills, research interests, education, and contact details.'
      : 'Hi. I’m the portfolio assistant in clearly labeled demo mode. I answer from the information on this site and won’t invent details.',
    false
  );
})();
