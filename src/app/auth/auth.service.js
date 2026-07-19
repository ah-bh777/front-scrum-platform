import { Injectable, computed, signal } from '@angular/core';
import * as i0 from "@angular/core";
const AUTH_STORAGE_KEY = 'front-scrum-platform-authenticated';
export class AuthService {
    authenticatedState = signal(this.readInitialState(), /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "authenticatedState" }] : /* istanbul ignore next */ []));
    isAuthenticated = computed(() => this.authenticatedState(), /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "isAuthenticated" }] : /* istanbul ignore next */ []));
    signIn() {
        this.authenticatedState.set(true);
        localStorage.setItem(AUTH_STORAGE_KEY, 'true');
    }
    signOut() {
        this.authenticatedState.set(false);
        localStorage.removeItem(AUTH_STORAGE_KEY);
    }
    readInitialState() {
        return localStorage.getItem(AUTH_STORAGE_KEY) === 'true';
    }
    static ɵfac = function AuthService_Factory(__ngFactoryType__) { return new (__ngFactoryType__ || AuthService)(); };
    static ɵprov = /*@__PURE__*/ i0.ɵɵdefineInjectable({ token: AuthService, factory: AuthService.ɵfac, providedIn: 'root' });
}
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassMetadata(AuthService, [{
        type: Injectable,
        args: [{
                providedIn: 'root'
            }]
    }], null, null); })();
