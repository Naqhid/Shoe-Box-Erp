const request = async (url, options = {}) => {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed: ${response.status}`);
  }

  return data;
};

export const api = {
  get: (url) => request(url),

  post: (url, data) =>
    request(url, {
      method: "POST",
      body: JSON.stringify(data)
    }),

  put: (url, data) =>
    request(url, {
      method: "PUT",
      body: JSON.stringify(data)
    }),

  delete: (url) =>
    request(url, {
      method: "DELETE"
    })
};