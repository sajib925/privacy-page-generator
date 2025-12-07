export const hasValidLicenseKey = async (): Promise<boolean> => {
  const siteId = document.querySelector('html')?.getAttribute('data-wf-site');

  const res = await fetch(
    // @ts-ignore
    `${import.meta.env.VITE_LICENSE_VALIDATION_API}/api/license?siteId=${siteId}&appName=ai-chatbot`
  );
  if (res.ok) {
    const data = await res.json();

    return data.active;
  }
  return false;
};
