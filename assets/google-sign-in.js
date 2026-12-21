// Home and standalone login use the same Firebase handler and session helpers.
import { GoogleAuthProvider, getAdditionalUserInfo, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

export { normalizeEmail, saveSession };
  function normalizeEmail(value){ return String(value||"").trim().toLowerCase(); }

  function saveSession(user, fallbackEmail=""){
    const email = normalizeEmail(user?.email||fallbackEmail);
    localStorage.setItem("getxh_user_name",         user?.displayName||"");
    localStorage.setItem("getxh_current_user_uid",  user?.uid||"");
    localStorage.setItem("getxh_user_logged_in",    "yes");
    localStorage.setItem("getxh_current_user",      email);
  }

export function connectGoogleSignIn(auth, db) {
  const googleProvider = new GoogleAuthProvider();
  // ── GOOGLE SIGN IN ──
  window.signInWithGoogle = async function() {
    window._isLoggingIn = true;
    window._gxGoogleSignIn = true;
    sessionStorage.removeItem("getxh_logged_out");
    const errBox = document.getElementById("errorBox");
    if (errBox) errBox.style.display = "none";
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const email = normalizeEmail(user.email);
      const username = user.displayName || (email ? email.split("@")[0] : "User");

      // Check if user is disabled / banned
      try {
        const uSnap = await getDoc(doc(db, "users", user.uid));
        if (uSnap.exists() && uSnap.data().disabled === true) {
          await signOut(auth);
          sessionStorage.removeItem("getxh_user_logged_in");
          localStorage.removeItem("getxh_user_logged_in");
          if (errBox) {
            errBox.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> Your account has been disabled by administrator.';
            errBox.style.display = 'flex';
          }
          window._isLoggingIn = false;
          window._gxGoogleSignIn = false;
          return;
        }
      } catch(e) {}

      // A missing wallet or country does not make a returning user new.
      const needsCountry = getAdditionalUserInfo(result)?.isNewUser === true;
      if (needsCountry) localStorage.setItem('gx_country_pending:' + user.uid, '1');
      saveSession(user, email);

      // Save user to MongoDB in background
      fetch("https://backend-for-email-verification-code-vwip.onrender.com/save-user", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: user.uid,
          email: email,
          mobile: "",
          username: username
        })
      }).catch(() => {});

      // Ensure Firestore records exist for Admin Panel & Dashboard
      try {
        // ONLY credit bonus if user came via a verified link click in this active session
        const _urlParams = new URLSearchParams(window.location.search);
        const _directRef = (_urlParams.get('ref') || _urlParams.get('r') || '').trim();
        const _sessionRef = sessionStorage.getItem('gx_ref_code') || '';
        const _isFromClick = sessionStorage.getItem('gx_ref_from_click') === '1';
        const _refCode = _directRef || (_isFromClick ? _sessionRef : '');

        const userBalSnap = await getDoc(doc(db, "Users", user.uid));
        const isNewUser = !userBalSnap.exists();

        // Check welcome bonus
        let welcomeBonus = 0;
        let campName = '';
        let validCamp = false;
        if (isNewUser && _refCode) {
          try {
            const campSnap = await getDoc(doc(db, "campaigns", _refCode));
            if (campSnap.exists()) {
              const cData = campSnap.data();
              if (cData.active !== false) {
                validCamp = true;
                welcomeBonus = Math.max(0, Number(cData.welcomeBonus) || 0);
                campName = cData.name || _refCode;
              }
            }
          } catch (_) {}
        }

        const writes = [
          setDoc(doc(db, "users", user.uid), {
            username: username,
            email: email,
            mobile: "",
            uid: user.uid,
            createdAt: serverTimestamp(),
            ...(isNewUser && validCamp && _refCode ? { refSource: _refCode, referredAt: Date.now(), ...(welcomeBonus > 0 ? { welcomeBonus } : {}) } : {})
          }, { merge: true }),
          setDoc(doc(db, "userData", user.uid), {
            ...(needsCountry ? { countryPending: true } : {}),
            username: username,
            email: email,
            mobile: "",
            uid: user.uid,
            createdAt: serverTimestamp(),
            ...(isNewUser && validCamp && _refCode ? { refSource: _refCode, referredAt: Date.now(), ...(welcomeBonus > 0 ? { welcomeBonus } : {}) } : {})
          }, { merge: true })
        ];

        // CRITICAL: Only set Balance if user record does NOT exist yet!
        if (isNewUser) {
          writes.push(
            setDoc(doc(db, "Users", user.uid), {
              Balance: 0,
              TotalOrders: 0,
              TotalSpent: 0
            }, { merge: true })
          );
        }
        await Promise.allSettled(writes);

        // Instant Telegram alert to admin for a brand-new Google signup
        if (isNewUser) {
          try {
            window.__gxAlertP = fetch("https://backend-for-email-verification-code-vwip.onrender.com/api/telegram-alert", {
              method: "POST",
              keepalive: true,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ type: "user", data: { email: email, name: username, phone: "" } })
            }).catch(() => {});
          } catch (_) {}
        }

        // Welcome bonus is granted server-side after the referral is verified
        try {
          if (typeof validCamp !== 'undefined' && validCamp && _refCode && auth.currentUser) {
            const _bt = await auth.currentUser.getIdToken();
            await fetch('https://backend-for-api-connect-g8ta.onrender.com/wallet/claim-bonus', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + _bt },
              body: JSON.stringify({ refCode: _refCode })
            });
          }
        } catch (_) {}

        // One-time consumption: Clear referral data immediately so future signups don't inherit it
        localStorage.removeItem('gx_ref_code');
        localStorage.removeItem('gx_ref_time');
        sessionStorage.removeItem('gx_ref_code');
        sessionStorage.removeItem('gx_ref_time');
        sessionStorage.removeItem('gx_ref_from_click');
      } catch(e) {
        console.warn("Firestore user sync warning:", e);
      }

      // Give the admin alert a moment to leave before the page changes (keepalive covers the rest)
      await Promise.race([window.__gxAlertP || Promise.resolve(), new Promise(r => setTimeout(r, 2500))]);
      window.location.replace("/dashboard");
    } catch (err) {
      window._gxGoogleSignIn = false;
      console.error("Google sign in error:", err);
      // Already signed in (only the later steps failed): don't strand the user on the login page
      if (auth.currentUser) { window.location.replace("/dashboard"); return; }
      if (err.code !== "auth/popup-closed-by-user" && err.code !== "auth/cancelled-popup-request") {
        if (errBox) {
          errBox.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> Google Sign-In failed. Please try again.';
          errBox.style.display = 'flex';
        }
      }
    }
  };
}
