const askBtn = document.getElementById("askBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");

const userQuestion = document.getElementById("userQuestion");
const apiKeyInput = document.getElementById("apiKey");
const modelSelect = document.getElementById("model");

const responseDiv = document.getElementById("response");
const responseSection = document.getElementById("responseSection");
const showQuestion = document.getElementById("showQuestion");

const errorDiv = document.getElementById("error");
const loadingDiv = document.getElementById("loading");

const charCount = document.getElementById("charCount");

// Contador de caracteres
userQuestion.addEventListener("input", () => {
  charCount.textContent = `${userQuestion.value.length} / 200`;
});

// Salvar API Key no localStorage
if (localStorage.getItem("apiKey"))
  apiKeyInput.value = localStorage.getItem("apiKey");
apiKeyInput.addEventListener("change", () =>
  localStorage.setItem("apiKey", apiKeyInput.value)
);

// Digitação simulada
async function typeEffect(element, text) {
  element.textContent = "";
  for (let char of text) {
    element.textContent += char;
    await new Promise((r) => setTimeout(r, 20));
  }
}

// Perguntar
askBtn.addEventListener("click", async () => {
  const apiKey = apiKeyInput.value.trim();
  const question = userQuestion.value.trim();
  const model = modelSelect.value;

  if (!apiKey) return showError("Por favor, insira sua API Key.");
  if (!question) return showError("Digite uma pergunta antes de enviar.");

  responseDiv.textContent = "";
  showQuestion.textContent = "";
  errorDiv.classList.add("hidden");
  responseSection.classList.add("hidden");
  loadingDiv.classList.remove("hidden");

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: question }],
      }),
    });

    if (!res.ok) throw new Error("Erro na comunicação com a API.");
    const data = await res.json();
    const answer = data.choices?.[0]?.message?.content || "Sem resposta.";

    showQuestion.textContent = question;
    responseSection.classList.remove("hidden");
    await typeEffect(responseDiv, answer);
    responseDiv.scrollIntoView({ behavior: "smooth" });
  } catch (err) {
    showError(err.message);
  } finally {
    loadingDiv.classList.add("hidden");
  }
});

// Limpar resposta
clearBtn.addEventListener("click", () => {
  if (!confirm("Tem certeza que deseja limpar a resposta?")) return;
  userQuestion.value = "";
  charCount.textContent = "0 / 200";
  responseDiv.textContent = "";
  showQuestion.textContent = "";
  responseSection.classList.add("hidden");
  errorDiv.classList.add("hidden");
});

// Copiar resposta
copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(responseDiv.textContent);
    copyBtn.textContent = "✅ Copiado!";
    setTimeout(() => (copyBtn.textContent = "📋 Copiar Resposta"), 1500);
  } catch (err) {
    alert("❌ Erro ao copiar resposta!");
  }
});

// Mostrar erro
function showError(msg) {
  errorDiv.textContent = msg;
  errorDiv.classList.remove("hidden");
  loadingDiv.classList.add("hidden");
}
