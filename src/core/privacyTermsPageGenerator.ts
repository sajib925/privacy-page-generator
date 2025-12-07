import { CONSTANT } from "../shared/constant";

// @ts-ignore
const API_URL = import.meta.env.VITE_BASE_API_URL;

  //  TYPES
interface PolicyBlock {
  title: string;
  description: string;
}

interface PolicyJson {
  mainTitle: string;
  mainDescription: string;
  blocks: PolicyBlock[];
}

  //  1) Fetch Policy HTML From Backend
export const generatePolicy = async (): Promise<string> => {
  const htmlEl = document.querySelector("html");
  const autoBusinessName = htmlEl?.getAttribute("data-business-name") ?? "Sajib's Portfolio";

  const autoWebsiteUrl = window.location.origin;

  const payload = {
    policyType: "Privacy Policy",
    businessName: autoBusinessName,
    websiteUrl: autoWebsiteUrl,
  };

  const res = await fetch(`${API_URL}/privacyTermsRouter/policy/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) throw new Error(`Network error ${res.status}`);

  const data = await res.json();
  return data.html as string;
};

  //  2) Extract policy JSON from backend HTML
function extractPolicyJson(wrapper: HTMLElement): PolicyJson {
  const mainTitle =
    wrapper.querySelector("h1")?.textContent?.trim() ?? "Privacy Policy";

  const mainDescription =
    wrapper.querySelector("p")?.textContent?.trim() ?? "";

  const blocks: PolicyBlock[] = [];

  wrapper.querySelectorAll("h2").forEach((h2) => {
    const title = h2.textContent?.trim() ?? "";
    const desc = h2.nextElementSibling?.textContent?.trim() ?? "";

    blocks.push({ title, description: desc });
  });

  return { mainTitle, mainDescription, blocks };
}

  //  3) Render JSON into Webflow DOM
function renderPolicy(data: PolicyJson): void {
  const mainTitleEl = document.querySelector(CONSTANT.MAIN_TITLE);
  if (mainTitleEl) mainTitleEl.textContent = data.mainTitle;

  const mainDescEl = document.querySelector(CONSTANT.MAIN_DESCRIPTION);
  if (mainDescEl) mainDescEl.textContent = data.mainDescription;

  const blockTemplate = document.querySelector(
    CONSTANT.BLOCK
  ) as HTMLElement | null;

  if (!blockTemplate) {
    console.error("❌ BLOCK TEMPLATE NOT FOUND. Check Webflow attributes.");
    return;
  }

  const parent = blockTemplate.parentElement;
  if (!parent) {
    console.error("❌ Block parent missing!");
    return;
  }

  const templateHTML = blockTemplate.outerHTML;
  blockTemplate.remove();

  data.blocks.forEach((item) => {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = templateHTML;

    const newBlock = wrapper.firstElementChild as HTMLElement;

    const titleEl = newBlock.querySelector(CONSTANT.SUB_TITLE);
    const descEl = newBlock.querySelector(CONSTANT.SUB_DESCRIPTION);

    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.description;

    parent.appendChild(newBlock);
  });
}

  //  4) Main initializer
export async function initPolicy(): Promise<void> {
  try {
    const htmlString = await generatePolicy();
    const wrapper = document.createElement("div");
    wrapper.innerHTML = htmlString;

    const jsonData = extractPolicyJson(wrapper);
    renderPolicy(jsonData);
  } catch (err) {
    console.error("❌ initPolicy Error:", err);
  }
}

  //  5) AUTO DRIVER
(function autoRunDriver() {
  const run = async () => {
    try {
      console.log("🚀 Auto Policy Driver Started");

      await new Promise((res) => setTimeout(res, 600));

      await initPolicy();
    } catch (err) {
      console.error("🔥 Auto Driver Error:", err);
    }
  };

  if (
    document.readyState === "complete" ||
    document.readyState === "interactive"
  ) {
    run();
  } else {
    document.addEventListener("DOMContentLoaded", run);
  }
})();
