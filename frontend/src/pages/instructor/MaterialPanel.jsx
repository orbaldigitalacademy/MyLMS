import React, { useState } from 'react';
import { studioAPI } from '../../services/studioApi';
export default function MaterialPanel({ draft, disabled, exec }) {
  const [file, setFile] = useState(null),
    [consent, setConsent] = useState(false),
    [key, setKey] = useState(0);
  const materials = draft.materials || [];
  return (
    <section className="os-card">
      <h2>Teaching source materials</h2>
      <p>
        Attach PDF, DOCX, PPTX or UTF-8 TXT to this private draft. Extracted
        text will guide AI generation. Originals are not retained.
      </p>
      <p>
        Maximum 5 files, 5 MiB each, 50,000 characters per file and 100,000
        combined. Scanned pages and images are not extracted.
      </p>
      <input
        key={key}
        type="file"
        accept=".pdf,.docx,.pptx,.txt"
        disabled={disabled || materials.length >= 5}
        onChange={(e) => {
          setFile(e.target.files[0] || null);
          setConsent(false);
        }}
      />
      <label>
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />{' '}
        I have permission to use this material and understand its text may be
        sent to the AI provider when generating.
      </label>
      <button
        type="button"
        disabled={
          disabled ||
          !file ||
          !consent ||
          materials.length >= 5 ||
          file.size > 5 * 1024 * 1024
        }
        onClick={() =>
          exec(
            () => studioAPI.uploadMaterial(draft.id, draft.revision, file),
            'Material extracted and attached.',
          ).then((ok) => {
            if (!ok) return;
            setFile(null);
            setConsent(false);
            setKey((k) => k + 1);
          })
        }
      >
        Upload and extract
      </button>
      {file?.size > 5 * 1024 * 1024 && <p>File exceeds 5 MiB.</p>}
      {materials.map((m) => (
        <details key={m.id}>
          <summary>
            {m.filename} · {m.characters.toLocaleString()} characters
          </summary>
          <pre
            style={{
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              maxHeight: 300,
              overflow: 'auto',
            }}
          >
            {m.text}
          </pre>
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              if (
                window.confirm(
                  'Remove this source from the draft? Existing outlines will require review.',
                )
              )
                exec(
                  () =>
                    studioAPI.removeMaterial(draft.id, draft.revision, m.id),
                  'Material removed.',
                );
            }}
          >
            Remove material
          </button>
        </details>
      ))}
    </section>
  );
}
