"use strict";

const nav = document.getElementById("site-nav");
const menu = document.querySelector(".menu-toggle");
const mobile = window.matchMedia("(max-width: 760px)");

function showMenu(expanded) {
  nav.dataset.collapsed = String(mobile.matches && !expanded);
  menu.setAttribute("aria-expanded", String(expanded));
}

function updateMenu() {
  showMenu(false);
  menu.hidden = !mobile.matches;
}

updateMenu();
mobile.addEventListener("change", updateMenu);
menu.addEventListener("click", () => {
  showMenu(menu.getAttribute("aria-expanded") !== "true");
});
nav.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobile.matches) {
    showMenu(false);
    menu.focus();
  }
});

function putText(element, value) {
  if (element && typeof value === "string" && value.trim()) {
    element.textContent = value;
    element.hidden = false;
  }
}

document.querySelectorAll("[data-wedding]").forEach((element) => {
  const value = element.dataset.wedding.split(".").reduce((entry, key) => entry?.[key], wedding);
  putText(element, value);
});

function httpUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

putText(document.getElementById("cover-date"), wedding.date);

const directions = document.getElementById("directions");
const directionsUrl = httpUrl(wedding.venue.directionsUrl);
if (directions && directionsUrl) {
  directions.href = directionsUrl;
  directions.hidden = false;
}

const schedule = document.getElementById("schedule");
if (schedule && wedding.schedule.length) {
  for (const { time, label, description } of wedding.schedule) {
    const item = document.createElement("li");
    const timeText = document.createElement("p");
    const labelText = document.createElement("p");
    timeText.className = "event-time";
    labelText.className = "event-label";
    timeText.textContent = time;
    labelText.textContent = label;
    item.append(timeText, labelText);
    if (description) {
      const detail = document.createElement("p");
      detail.className = "note";
      detail.textContent = description;
      item.append(detail);
    }
    schedule.append(item);
  }
  document.getElementById("schedule-pending").hidden = true;
  schedule.hidden = false;
}

const travel = document.getElementById("travel");
if (travel && travel.querySelector("[data-wedding]:not([hidden])")) {
  travel.hidden = false;
}

const registryLinks = document.getElementById("registry-links");
if (registryLinks) {
  for (const { name, url } of wedding.registries) {
    const linkUrl = httpUrl(url);
    if (!name || !linkUrl) continue;
    const item = document.createElement("li");
    const link = document.createElement("a");
    const arrow = document.createElement("span");
    arrow.textContent = "↗";
    arrow.setAttribute("aria-hidden", "true");
    link.className = "button button-outline";
    link.textContent = name;
    link.href = linkUrl;
    link.append(arrow);
    item.append(link);
    registryLinks.append(item);
  }
  if (registryLinks.childElementCount) {
    document.getElementById("registry-pending").hidden = true;
    registryLinks.hidden = false;
  }
}

const rsvpPending = document.getElementById("rsvp-pending");
if (rsvpPending) {
  const { deadline, formUrl, email } = wedding.rsvp;
  const hostedUrl = httpUrl(formUrl);
  const hostedRsvp = document.getElementById("hosted-rsvp");
  const emailRsvp = document.getElementById("email-rsvp");
  const address = email.trim();
  // Accept a single mail address, without mailto parameters or headers.
  const hasAddress = /^[^\s@?&#,;]+@[^\s@?&#,;]+\.[^\s@?&#,;]+$/.test(address);

  if (hostedUrl || hasAddress) {
    rsvpPending.hidden = true;
    if (deadline) putText(document.getElementById("rsvp-deadline"), `Kindly reply by ${deadline}.`);
  }

  if (hostedUrl) {
    hostedRsvp.href = hostedUrl;
    hostedRsvp.hidden = false;
  } else if (hasAddress) {
    emailRsvp.hidden = false;
    const guestFields = document.getElementById("guest-fields");
    const attendance = emailRsvp.elements.attendance;
    const guestNames = emailRsvp.elements.guestNames;
    const dietary = emailRsvp.elements.dietary;

    emailRsvp.addEventListener("change", () => {
      const attending = attendance.value === "Attending";
      guestFields.hidden = !attending;
      guestNames.disabled = !attending;
      dietary.disabled = !attending;
    });

    emailRsvp.addEventListener("submit", (event) => {
      event.preventDefault();
      const fields = new FormData(emailRsvp);
      const name = fields.get("guestName").trim();
      if (!name) {
        emailRsvp.elements.guestName.focus();
        return;
      }
      const lines = [`Name: ${name}`, `Response: ${attendance.value}`];
      for (const [field, label] of [["guestNames", "Other guests"], ["dietary", "Dietary requirements"]]) {
        const value = fields.get(field)?.trim();
        if (value) lines.push(`${label}: ${value}`);
      }
      const subject = encodeURIComponent("Dennis & Maddie wedding RSVP");
      const body = encodeURIComponent(lines.join("\r\n"));
      const recipient = encodeURIComponent(address).replace(/%40/g, "@");
      window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
    });
  }
}
