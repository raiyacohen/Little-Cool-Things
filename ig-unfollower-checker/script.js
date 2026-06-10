// Step 1: make sure ur on insta
if (window.location.origin !== "https://www.instagram.com") {
  alert("You need to be on Instagram first! Taking you there now...");
  window.location.href = "https://www.instagram.com";
}

// CHANGE THIS!!!!! PUT UR USERNAME HERE!!!!
const MY_USERNAME = "your_username_here";

// VIP pass so Instagram knows the request is real
const HEADERS = {
  "X-IG-App-ID": "936619743392459"
};

// asks Instagram for your numeric ID
async function getUserID(username) {
  const url = `https://www.instagram.com/api/v1/users/web_profile_info/?username=${username}`;
  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    headers: HEADERS
  });
  const data = await response.json();
  return data.data.user.id;
}

// fetches ALL followers OR following, one page at a time
async function fetchList(userID, listType) {
  let results = [];
  let nextPage = "";

  console.log(`Starting to fetch your ${listType}...`);

  while (true) {
    let url = `https://www.instagram.com/api/v1/friendships/${userID}/${listType}/?count=50`;
    if (nextPage) url += `&max_id=${nextPage}`;

    const response = await fetch(url, {
      method: "GET",
      credentials: "include",
      headers: HEADERS
    });

    const data = await response.json();
    results = results.concat(data.users);

    console.log(`Loaded ${results.length} ${listType} so far...`);

    if (data.next_max_id) {
      nextPage = data.next_max_id;
      const wait = Math.floor(Math.random() * 700) + 600;
      await new Promise(r => setTimeout(r, wait));
    } else {
      break;
    }
  }

  console.log(`Done! Found ${results.length} ${listType}.`);
  return results;
}

// compares the two lists
function findNonFollowers(followers, following) {
  const followerSet = new Set(followers.map(u => u.username.toLowerCase()));
  const notFollowingBack = following.filter(u => {
    return !followerSet.has(u.username.toLowerCase());
  });
  return notFollowingBack;
}

// builds and shows the popup panel
function showPanel(notFollowingBack, totalFollowers, totalFollowing) {
  const existing = document.getElementById("ig-checker-panel");
  if (existing) existing.remove();

  const panel = document.createElement("div");
  panel.id = "ig-checker-panel";

  panel.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    width: 340px;
    max-height: 80vh;
    background: #ffffff;
    border-radius: 16px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.18);
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-size: 14px;
    z-index: 99999;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  `;

  const percent = Math.round((notFollowingBack.length / totalFollowing) * 100);

  const rows = notFollowingBack.map(user => `
    <div style="display:flex; align-items:center; gap:10px; padding:10px 16px; border-bottom:1px solid #f0f0f0;">
      <img src="${user.profile_pic_url}" width="36" height="36"
        style="border-radius:50%; object-fit:cover; flex-shrink:0;"
        onerror="this.style.display='none'"
      />
      <div style="flex:1; min-width:0;">
        <div style="font-weight:600; color:#111; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
          @${user.username}
        </div>
        <div style="color:#888; font-size:12px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
          ${user.full_name || ""}
        </div>
      </div>
      <a href="https://www.instagram.com/${user.username}/" target="_blank"
        style="background:#0095f6; color:#fff; border-radius:8px; padding:6px 12px;
               font-size:12px; font-weight:600; text-decoration:none; flex-shrink:0;">
        Visit
      </a>
    </div>
  `).join("");

  panel.innerHTML = `
    <div style="padding:16px; border-bottom:1px solid #f0f0f0;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <span style="font-weight:700; font-size:16px; color:#111;">👻 IG Unfollower Checker</span>
        <button onclick="document.getElementById('ig-checker-panel').remove()"
          style="background:none; border:none; font-size:20px; cursor:pointer; color:#888; line-height:1;">
          ×
        </button>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px; text-align:center;">
        <div style="background:#f8f8f8; border-radius:10px; padding:10px;">
          <div style="font-size:18px; font-weight:700; color:#111;">${totalFollowers}</div>
          <div style="font-size:11px; color:#888; margin-top:2px;">Followers</div>
        </div>
        <div style="background:#f8f8f8; border-radius:10px; padding:10px;">
          <div style="font-size:18px; font-weight:700; color:#111;">${totalFollowing}</div>
          <div style="font-size:11px; color:#888; margin-top:2px;">Following</div>
        </div>
        <div style="background:#fff0f0; border-radius:10px; padding:10px;">
          <div style="font-size:18px; font-weight:700; color:#e0405a;">${notFollowingBack.length}</div>
          <div style="font-size:11px; color:#e0405a; margin-top:2px;">👻 Not back (${percent}%)</div>
        </div>
      </div>
    </div>
    <div style="overflow-y:auto; flex:1;">
      ${rows.length > 0 ? rows : `<div style="padding:24px; text-align:center; color:#888;">🎉 Everyone follows you back!</div>`}
    </div>
  `;

  document.body.appendChild(panel);
}

// THE MAIN FUNCTION — runs everything in order
async function run() {
  console.log("👻 Starting IG Unfollower Checker...");

  const userID = await getUserID(MY_USERNAME);
  console.log("✅ Got user ID:", userID);

  const followers = await fetchList(userID, "followers");
  const following = await fetchList(userID, "following");

  const notFollowingBack = findNonFollowers(followers, following);

  console.log(`👻 Done! ${notFollowingBack.length} people don't follow you back.`);

  showPanel(notFollowingBack, followers.length, following.length);
}

run();
