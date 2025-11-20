'use client';

import React, { useEffect, useMemo, useState } from 'react';

type PageInfo = {
  id: string;
  name: string;
  instagram_business_account?: { id: string; username?: string } | null;
};

type Platform = 'facebook' | 'instagram';

export default function HomePage() {
  const [isAuthed, setIsAuthed] = useState<boolean>(false);
  const [pages, setPages] = useState<PageInfo[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('facebook');
  const [selectedPageId, setSelectedPageId] = useState<string>('');
  const [selectedIgUserId, setSelectedIgUserId] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [linkUrl, setLinkUrl] = useState<string>('');
  const [scheduleAt, setScheduleAt] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);
  const [logs, setLogs] = useState<string[]>([]);

  const igAccounts = useMemo(() => {
    return pages
      .map((p) => p.instagram_business_account)
      .filter(Boolean)
      .map((x) => x!) as { id: string; username?: string }[];
  }, [pages]);

  useEffect(() => {
    // Check auth by trying to load pages
    (async () => {
      try {
        const res = await fetch('/api/pages', { cache: 'no-store' });
        if (res.ok) {
          setIsAuthed(true);
          const data = await res.json();
          setPages(data.pages || []);
        } else {
          setIsAuthed(false);
        }
      } catch (e) {
        setIsAuthed(false);
      }
    })();
  }, []);

  const login = () => {
    window.location.href = '/api/auth/login';
  };

  const postNow = async () => {
    setBusy(true);
    setLogs((l) => ["Posting...", ...l]);
    try {
      let res: Response;
      if (selectedPlatform === 'facebook') {
        res = await fetch('/api/post/facebook', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pageId: selectedPageId,
            message,
            link: linkUrl || undefined,
            imageUrl: imageUrl || undefined,
            scheduledUnix: scheduleAt ? Math.floor(new Date(scheduleAt).getTime() / 1000) : undefined
          })
        });
      } else {
        res = await fetch('/api/post/instagram', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            igUserId: selectedIgUserId,
            caption: message,
            imageUrl
          })
        });
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setLogs((l) => [
        `${selectedPlatform === 'facebook' ? 'Facebook' : 'Instagram'} success: ${JSON.stringify(data)}`,
        ...l
      ]);
    } catch (e: any) {
      setLogs((l) => [String(e.message || e), ...l]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <h2>Compose and Automate Posts</h2>

      {!isAuthed ? (
        <div className="row">
          <div className="col">
            <p>Connect your Meta account to continue.</p>
            <button onClick={login}>Connect Meta</button>
          </div>
        </div>
      ) : (
        <>
          <div className="row">
            <div className="col">
              <label>Platform</label>
              <select
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value as Platform)}
              >
                <option value="facebook">Facebook Page</option>
                <option value="instagram">Instagram</option>
              </select>
            </div>
            {selectedPlatform === 'facebook' ? (
              <div className="col">
                <label>Facebook Page</label>
                <select
                  value={selectedPageId}
                  onChange={(e) => setSelectedPageId(e.target.value)}
                >
                  <option value="">Select a page</option>
                  {pages.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="col">
                <label>Instagram Account</label>
                <select
                  value={selectedIgUserId}
                  onChange={(e) => setSelectedIgUserId(e.target.value)}
                >
                  <option value="">Select account</option>
                  {igAccounts.map((ig) => (
                    <option key={ig.id} value={ig.id}>{ig.username || ig.id}</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="row">
            <div className="col">
              <label>Message / Caption</label>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write your post..." />
            </div>
          </div>

          <div className="row">
            <div className="col">
              <label>Image URL (optional)</label>
              <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
            </div>
            {selectedPlatform === 'facebook' && (
              <div className="col">
                <label>Link URL (optional)</label>
                <input type="url" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://..." />
              </div>
            )}
          </div>

          {selectedPlatform === 'facebook' && (
            <div className="row">
              <div className="col">
                <label>Schedule at (optional, Facebook only)</label>
                <input type="datetime-local" value={scheduleAt} onChange={(e) => setScheduleAt(e.target.value)} />
              </div>
            </div>
          )}

          <div className="row" style={{ alignItems: 'end' }}>
            <div className="col">
              <button onClick={postNow} disabled={busy || (selectedPlatform==='facebook' ? !selectedPageId : !selectedIgUserId)}>
                {selectedPlatform === 'facebook' ? (scheduleAt ? 'Schedule Facebook Post' : 'Post to Facebook') : 'Post to Instagram'}
              </button>
            </div>
          </div>

          <hr />
          <div>
            <span className="badge">Logs</span>
            <ul>
              {logs.map((l, i) => (
                <li key={i} style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12 }}>{l}</li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
