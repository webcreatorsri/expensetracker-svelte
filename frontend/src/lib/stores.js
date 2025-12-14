import { writable } from "svelte/store";
import { browser } from "$app/environment";

// Simple stores without complex types
export const user = writable(browser ? JSON.parse(localStorage.getItem("user") || "null") : null);
export const authToken = writable(browser ? localStorage.getItem("authToken") : null);

// Update localStorage when stores change
if (browser) {
    user.subscribe(value => {
        localStorage.setItem("user", JSON.stringify(value));
    });
    authToken.subscribe(value => {
        if (value) {
            localStorage.setItem("authToken", value);
        } else {
            localStorage.removeItem("authToken");
        }
    });
}

// Expenses store
export const expenses = writable([]);
export const monthlySummary = writable([]);
export const categories = writable([]);
