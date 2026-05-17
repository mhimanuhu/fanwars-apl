import { useState, useCallback } from 'react';

const GEMINI_KEY = import.meta.env.VITE_GEMINI_KEY || 'AIzaSyCnDqE-FQXYbD0wIFC9quOeX7TU6lrfIKg';
const IMAGEN_URL =
  `https://generativelanguage.googleapis.com/v1beta/models/` +
  `gemini-2.0-flash-preview-image-generation:generateContent?key=${GEMINI_KEY}`;

function buildPrompt(cskPct, rcbPct, questionText) {
  const diff = Math.abs(cskPct - rcbPct);
  
  let roastContext = '';
  if (questionText) {
    roastContext = ` The fans are holding a banner reacting to the recent question: "${questionText}".`;
  }

  if (diff <= 10) {
    return (
      'Epic cartoon fan standoff. Split down center — yellow left, red right. ' +
      'Both crowds screaming across a line of fire. Bold sign: IT AIN\'T OVER. ' +
      'Another fan holding a healthy roast sign saying "STILL LOADING...". ' +
      'Lightning. Dark stadium. No real faces. 9:16 portrait.' + roastContext
    );
  } else if (cskPct > rcbPct) {
    return (
      'Cartoon cricket fan battle illustration. Left: jubilant yellow crowd, ' +
      'arms raised, fireworks, bold sign: THALA FOR A REASON. Right: red fans ' +
      'with heads down, one holding a funny, healthy roast sign saying "AT LEAST WE HAVE HEART". ' +
      'Dark stadium. Bold flat colors. No real faces. High energy. 9:16 portrait.' + roastContext
    );
  } else {
    return (
      'Cartoon cricket fan battle illustration. Left: roaring red-gold crowd, ' +
      'fists raised, fire backdrop. Right: yellow fans sweating, nervous. ' +
      'Bold sign: EE SALA FOR REAL? One fan holding a healthy roast sign saying "YELLOW BRICK ROAD ENDS HERE". ' +
      'Dark stadium. Bold flat colors. No real faces. 9:16 portrait.' + roastContext
    );
  }
}

export function useImagenGeneration() {
  const [imageData, setImageData] = useState(null); // { src, mimeType }
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const generate = useCallback(async ({ cskPct = 50, rcbPct = 50, questionText } = {}) => {
    setLoading(true);
    setFailed(false);
    setImageData(null);

    const prompt = buildPrompt(cskPct, rcbPct, questionText);

    try {
      const res = await fetch(IMAGEN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ['image', 'text'] },
        }),
      });
      const json = await res.json();
      const parts = json.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find(p => p.inlineData);
      if (!imgPart) throw new Error('No image part in response');
      setImageData({
        src: `data:${imgPart.inlineData.mimeType};base64,${imgPart.inlineData.data}`,
        mimeType: imgPart.inlineData.mimeType,
      });
    } catch (e) {
      console.warn('[Imagen] silent fallback:', e.message);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setImageData(null);
    setLoading(false);
    setFailed(false);
  }, []);

  return { imageData, loading, failed, generate, reset };
}
