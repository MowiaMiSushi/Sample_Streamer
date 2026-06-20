// Jedno ponowienie przy błędzie sieci / transient error z Supabase.
export async function withRetry(queryFn, retries = 1) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const result = await queryFn();
      if (result.error) {
        lastError = result.error;
        if (attempt < retries) {
          await new Promise((r) => setTimeout(r, 400));
          continue;
        }
      }
      return result;
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400));
      }
    }
  }
  throw lastError;
}
