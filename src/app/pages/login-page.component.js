import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../auth/auth.service';
import * as i0 from "@angular/core";
import * as i1 from "@angular/forms";
import * as i2 from "@angular/material/card";
import * as i3 from "@angular/material/form-field";
import * as i4 from "@angular/material/input";
import * as i5 from "@angular/material/checkbox";
import * as i6 from "@angular/material/button";
import * as i7 from "@angular/material/icon";
import * as i8 from "@angular/material/progress-spinner";
function LoginPageComponent_Conditional_23_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "mat-error");
    i0.ɵɵtext(1, "Email is required.");
    i0.ɵɵelementEnd();
} }
function LoginPageComponent_Conditional_24_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "mat-error");
    i0.ɵɵtext(1, "Please enter a valid email.");
    i0.ɵɵelementEnd();
} }
function LoginPageComponent_Conditional_32_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "mat-error");
    i0.ɵɵtext(1, "Password is required.");
    i0.ɵɵelementEnd();
} }
function LoginPageComponent_Conditional_33_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "mat-error");
    i0.ɵɵtext(1, "Minimum 8 characters.");
    i0.ɵɵelementEnd();
} }
function LoginPageComponent_Conditional_40_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelement(0, "mat-spinner", 22);
} }
function LoginPageComponent_Conditional_41_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵtext(0, " Sign In ");
} }
export class LoginPageComponent {
    auth = inject(AuthService);
    fb = inject(FormBuilder);
    router = inject(Router);
    loading = signal(false, /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "loading" }] : /* istanbul ignore next */ []));
    showPassword = signal(false, /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "showPassword" }] : /* istanbul ignore next */ []));
    rememberMe = signal(false, /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "rememberMe" }] : /* istanbul ignore next */ []));
    loginForm = this.fb.nonNullable.group({
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(8)]]
    });
    submitDisabled = computed(() => this.loginForm.invalid || this.loading(), /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "submitDisabled" }] : /* istanbul ignore next */ []));
    constructor() {
        if (this.auth.isAuthenticated()) {
            void this.router.navigateByUrl('/dashboard');
        }
    }
    togglePassword() {
        this.showPassword.update((value) => !value);
    }
    toggleRemember() {
        this.rememberMe.update((value) => !value);
    }
    signIn() {
        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched();
            return;
        }
        this.loading.set(true);
        setTimeout(() => {
            this.auth.signIn();
            this.loading.set(false);
            void this.router.navigateByUrl('/dashboard');
        }, 900);
    }
    static ɵfac = function LoginPageComponent_Factory(__ngFactoryType__) { return new (__ngFactoryType__ || LoginPageComponent)(); };
    static ɵcmp = /*@__PURE__*/ i0.ɵɵdefineComponent({ type: LoginPageComponent, selectors: [["app-login-page"]], decls: 51, vars: 10, consts: [[1, "login-shell", "relative", "flex", "min-h-screen", "items-center", "justify-center", "overflow-hidden", "px-4", "py-10"], [1, "absolute", "-left-40", "-top-40", "h-96", "w-96", "rounded-full", "bg-rose-900/10", "blur-3xl", "animate-pulse"], [1, "absolute", "-right-52", "top-20", "h-[32rem]", "w-[32rem]", "rounded-full", "bg-rose-800/10", "blur-3xl", "animate-pulse"], [1, "absolute", "bottom-[-120px]", "left-1/2", "h-[26rem]", "w-[26rem]", "-translate-x-1/2", "rounded-full", "bg-rose-700/10", "blur-3xl", "animate-pulse"], [1, "absolute", "right-12", "top-24", "h-56", "w-56", "rounded-full", "border", "border-rose-900/10"], [1, "absolute", "bottom-16", "left-16", "h-72", "w-72", "rounded-full", "border", "border-rose-800/10"], [1, "login-card", "relative", "z-10", "w-full", "max-w-[440px]", "rounded-[28px]", "border", "border-stone-200", "bg-white", "p-8", "shadow-2xl"], [1, "mb-8", "flex", "justify-center"], [1, "flex", "h-20", "w-20", "items-center", "justify-center", "rounded-3xl", "bg-rose-900", "text-white", "shadow-xl"], [1, "!h-10", "!w-10", "!text-4xl"], [1, "mb-2", "text-center", "text-3xl", "font-bold", "tracking-tight", "text-stone-900"], [1, "mb-8", "text-center", "text-stone-500"], [1, "space-y-5", 3, "ngSubmit", "formGroup"], ["appearance", "outline", 1, "w-full"], ["matInput", "", "type", "email", "formControlName", "email", "autocomplete", "email", "aria-label", "Email"], ["matSuffix", ""], ["matInput", "", "formControlName", "password", "autocomplete", "current-password", "aria-label", "Password", 3, "type"], ["mat-icon-button", "", "matSuffix", "", "type", "button", 3, "click"], [1, "flex", "items-center", "justify-between"], [3, "change", "checked"], ["href", "#", 1, "text-sm", "font-medium", "text-rose-900", "transition", "hover:text-rose-700"], ["mat-flat-button", "", "color", "primary", 1, "h-12", "w-full", "rounded-xl", "bg-rose-900", "text-base", "font-semibold", "text-white", "transition-all", "duration-300", "hover:-translate-y-0.5", "hover:bg-rose-800", "active:scale-[0.98]", 3, "disabled"], ["diameter", "22"], [1, "my-8", "flex", "items-center"], [1, "h-px", "flex-1", "bg-stone-200"], [1, "mx-4", "text-sm", "text-stone-400"], [1, "text-center", "text-sm", "text-stone-500"], ["href", "#", 1, "font-semibold", "text-rose-900", "hover:text-rose-700"]], template: function LoginPageComponent_Template(rf, ctx) { if (rf & 1) {
            i0.ɵɵelementStart(0, "div", 0);
            i0.ɵɵelement(1, "div", 1)(2, "div", 2)(3, "div", 3)(4, "div", 4)(5, "div", 5);
            i0.ɵɵelementStart(6, "mat-card", 6)(7, "mat-card-content")(8, "div", 7)(9, "div", 8)(10, "mat-icon", 9);
            i0.ɵɵtext(11, "groups");
            i0.ɵɵelementEnd()()();
            i0.ɵɵelementStart(12, "h1", 10);
            i0.ɵɵtext(13, " Welcome to Front Scrum Platform ");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(14, "p", 11);
            i0.ɵɵtext(15, " Sign in to continue managing your Scrum workspace. ");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(16, "form", 12);
            i0.ɵɵlistener("ngSubmit", function LoginPageComponent_Template_form_ngSubmit_16_listener() { return ctx.signIn(); });
            i0.ɵɵelementStart(17, "mat-form-field", 13)(18, "mat-label");
            i0.ɵɵtext(19, "Email");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(20, "input", 14);
            i0.ɵɵcontrolCreate();
            i0.ɵɵelementStart(21, "mat-icon", 15);
            i0.ɵɵtext(22, "mail");
            i0.ɵɵelementEnd();
            i0.ɵɵconditionalCreate(23, LoginPageComponent_Conditional_23_Template, 2, 0, "mat-error");
            i0.ɵɵconditionalCreate(24, LoginPageComponent_Conditional_24_Template, 2, 0, "mat-error");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(25, "mat-form-field", 13)(26, "mat-label");
            i0.ɵɵtext(27, "Password");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(28, "input", 16);
            i0.ɵɵcontrolCreate();
            i0.ɵɵelementStart(29, "button", 17);
            i0.ɵɵlistener("click", function LoginPageComponent_Template_button_click_29_listener() { return ctx.togglePassword(); });
            i0.ɵɵelementStart(30, "mat-icon");
            i0.ɵɵtext(31);
            i0.ɵɵelementEnd()();
            i0.ɵɵconditionalCreate(32, LoginPageComponent_Conditional_32_Template, 2, 0, "mat-error");
            i0.ɵɵconditionalCreate(33, LoginPageComponent_Conditional_33_Template, 2, 0, "mat-error");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(34, "div", 18)(35, "mat-checkbox", 19);
            i0.ɵɵlistener("change", function LoginPageComponent_Template_mat_checkbox_change_35_listener() { return ctx.toggleRemember(); });
            i0.ɵɵtext(36, " Remember me ");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(37, "a", 20);
            i0.ɵɵtext(38, " Forgot password? ");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(39, "button", 21);
            i0.ɵɵconditionalCreate(40, LoginPageComponent_Conditional_40_Template, 1, 0, "mat-spinner", 22)(41, LoginPageComponent_Conditional_41_Template, 1, 0);
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(42, "div", 23);
            i0.ɵɵelement(43, "div", 24);
            i0.ɵɵelementStart(44, "span", 25);
            i0.ɵɵtext(45, "OR");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(46, "div", 24);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(47, "p", 26);
            i0.ɵɵtext(48, " Don't have an account? ");
            i0.ɵɵelementStart(49, "a", 27);
            i0.ɵɵtext(50, "Create one");
            i0.ɵɵelementEnd()()()()();
        } if (rf & 2) {
            i0.ɵɵadvance(16);
            i0.ɵɵproperty("formGroup", ctx.loginForm);
            i0.ɵɵadvance(4);
            i0.ɵɵcontrol();
            i0.ɵɵadvance(3);
            i0.ɵɵconditional(ctx.loginForm.controls.email.hasError("required") && ctx.loginForm.controls.email.touched ? 23 : -1);
            i0.ɵɵadvance();
            i0.ɵɵconditional(ctx.loginForm.controls.email.hasError("email") && ctx.loginForm.controls.email.touched ? 24 : -1);
            i0.ɵɵadvance(4);
            i0.ɵɵproperty("type", ctx.showPassword() ? "text" : "password");
            i0.ɵɵcontrol();
            i0.ɵɵadvance(3);
            i0.ɵɵtextInterpolate(ctx.showPassword() ? "visibility_off" : "visibility");
            i0.ɵɵadvance();
            i0.ɵɵconditional(ctx.loginForm.controls.password.hasError("required") && ctx.loginForm.controls.password.touched ? 32 : -1);
            i0.ɵɵadvance();
            i0.ɵɵconditional(ctx.loginForm.controls.password.hasError("minlength") && ctx.loginForm.controls.password.touched ? 33 : -1);
            i0.ɵɵadvance(2);
            i0.ɵɵproperty("checked", ctx.rememberMe());
            i0.ɵɵadvance(4);
            i0.ɵɵproperty("disabled", ctx.loginForm.invalid || ctx.loading());
            i0.ɵɵadvance();
            i0.ɵɵconditional(ctx.loading() ? 40 : 41);
        } }, dependencies: [ReactiveFormsModule, i1.ɵNgNoValidate, i1.DefaultValueAccessor, i1.NgControlStatus, i1.NgControlStatusGroup, i1.FormGroupDirective, i1.FormControlName, MatCardModule, i2.MatCard, i2.MatCardContent, MatFormFieldModule, i3.MatFormField, i3.MatLabel, i3.MatError, i3.MatSuffix, MatInputModule, i4.MatInput, MatCheckboxModule, i5.MatCheckbox, MatButtonModule, i6.MatButton, i6.MatIconButton, MatIconModule, i7.MatIcon, MatProgressSpinnerModule, i8.MatProgressSpinner], styles: ["[_nghost-%COMP%] {\n  display: block;\n  min-height: 100vh;\n  animation: _ngcontent-%COMP%_pageFade 0.45s ease;\n}\n\n.login-shell[_ngcontent-%COMP%] {\n  background:\n    radial-gradient(circle at top left, rgba(190, 18, 60, 0.08), transparent 34%),\n    radial-gradient(circle at bottom right, rgba(120, 53, 15, 0.08), transparent 30%),\n    linear-gradient(180deg, #fafaf9 0%, #f5f5f4 100%);\n}\n\n.login-card[_ngcontent-%COMP%] {\n  opacity: 0;\n  transform: translateY(24px) scale(0.985);\n  animation: _ngcontent-%COMP%_cardEntrance 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;\n  transition: transform 0.22s ease, box-shadow 0.22s ease;\n}\n\n.login-card[_ngcontent-%COMP%]:hover {\n  transform: translateY(-3px);\n}\n\n.login-card[_ngcontent-%COMP%]   :is(h1[_ngcontent-%COMP%], p[_ngcontent-%COMP%], form[_ngcontent-%COMP%], .my-8[_ngcontent-%COMP%], .text-center[_ngcontent-%COMP%]) {\n  opacity: 0;\n  transform: translateY(10px);\n  animation: _ngcontent-%COMP%_fadeUp 0.45s ease forwards;\n}\n\n.login-card[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%] {\n  animation-delay: 0.08s;\n}\n\n.login-card[_ngcontent-%COMP%]   p[_ngcontent-%COMP%] {\n  animation-delay: 0.16s;\n}\n\n.login-card[_ngcontent-%COMP%]   form[_ngcontent-%COMP%] {\n  animation-delay: 0.24s;\n}\n\n.login-card[_ngcontent-%COMP%]   .my-8[_ngcontent-%COMP%] {\n  animation-delay: 0.32s;\n}\n\n.login-card[_ngcontent-%COMP%]   .text-center[_ngcontent-%COMP%]:last-child {\n  animation-delay: 0.4s;\n}\n\n.mat-mdc-form-field[_ngcontent-%COMP%] {\n  transition: transform 0.18s ease, filter 0.2s ease;\n}\n\n.mat-mdc-form-field[_ngcontent-%COMP%]:hover {\n  transform: translateY(-1px);\n}\n\nbutton[mat-flat-button][_ngcontent-%COMP%] {\n  transition: transform 0.18s ease, filter 0.2s ease;\n}\n\nbutton[mat-flat-button][_ngcontent-%COMP%]:hover {\n  transform: translateY(-2px);\n}\n\nbutton[mat-flat-button][_ngcontent-%COMP%]:active {\n  transform: scale(0.985);\n}\n\na[_ngcontent-%COMP%] {\n  transition: color 0.2s ease, opacity 0.2s ease;\n}\n\na[_ngcontent-%COMP%]:hover {\n  opacity: 0.8;\n}\n\nmat-spinner[_ngcontent-%COMP%] {\n  margin: auto;\n}\n\n@keyframes _ngcontent-%COMP%_pageFade {\n  from {\n    opacity: 0;\n  }\n  to {\n    opacity: 1;\n  }\n}\n\n@keyframes _ngcontent-%COMP%_cardEntrance {\n  from {\n    opacity: 0;\n    transform: translateY(24px) scale(0.985);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0) scale(1);\n  }\n}\n\n@keyframes _ngcontent-%COMP%_fadeUp {\n  from {\n    opacity: 0;\n    transform: translateY(10px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n\n@media (max-width: 640px) {\n  .login-card[_ngcontent-%COMP%] {\n    margin: 20px;\n    border-radius: 24px;\n  }\n}"] });
}
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassMetadata(LoginPageComponent, [{
        type: Component,
        args: [{ selector: 'app-login-page', standalone: true, imports: [
                    ReactiveFormsModule,
                    MatCardModule,
                    MatFormFieldModule,
                    MatInputModule,
                    MatCheckboxModule,
                    MatButtonModule,
                    MatIconModule,
                    MatProgressSpinnerModule
                ], template: "<div class=\"login-shell relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10\">\n  <div class=\"absolute -left-40 -top-40 h-96 w-96 rounded-full bg-rose-900/10 blur-3xl animate-pulse\"></div>\n  <div class=\"absolute -right-52 top-20 h-[32rem] w-[32rem] rounded-full bg-rose-800/10 blur-3xl animate-pulse\"></div>\n  <div class=\"absolute bottom-[-120px] left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-rose-700/10 blur-3xl animate-pulse\"></div>\n  <div class=\"absolute right-12 top-24 h-56 w-56 rounded-full border border-rose-900/10\"></div>\n  <div class=\"absolute bottom-16 left-16 h-72 w-72 rounded-full border border-rose-800/10\"></div>\n\n  <mat-card class=\"login-card relative z-10 w-full max-w-[440px] rounded-[28px] border border-stone-200 bg-white p-8 shadow-2xl\">\n    <mat-card-content>\n      <div class=\"mb-8 flex justify-center\">\n        <div class=\"flex h-20 w-20 items-center justify-center rounded-3xl bg-rose-900 text-white shadow-xl\">\n          <mat-icon class=\"!h-10 !w-10 !text-4xl\">groups</mat-icon>\n        </div>\n      </div>\n\n      <h1 class=\"mb-2 text-center text-3xl font-bold tracking-tight text-stone-900\">\n        Welcome to Front Scrum Platform\n      </h1>\n\n      <p class=\"mb-8 text-center text-stone-500\">\n        Sign in to continue managing your Scrum workspace.\n      </p>\n\n      <form [formGroup]=\"loginForm\" (ngSubmit)=\"signIn()\" class=\"space-y-5\">\n        <mat-form-field appearance=\"outline\" class=\"w-full\">\n          <mat-label>Email</mat-label>\n          <input\n            matInput\n            type=\"email\"\n            formControlName=\"email\"\n            autocomplete=\"email\"\n            aria-label=\"Email\"\n          />\n          <mat-icon matSuffix>mail</mat-icon>\n\n          @if (loginForm.controls.email.hasError('required') && loginForm.controls.email.touched) {\n            <mat-error>Email is required.</mat-error>\n          }\n\n          @if (loginForm.controls.email.hasError('email') && loginForm.controls.email.touched) {\n            <mat-error>Please enter a valid email.</mat-error>\n          }\n        </mat-form-field>\n\n        <mat-form-field appearance=\"outline\" class=\"w-full\">\n          <mat-label>Password</mat-label>\n          <input\n            matInput\n            [type]=\"showPassword() ? 'text' : 'password'\"\n            formControlName=\"password\"\n            autocomplete=\"current-password\"\n            aria-label=\"Password\"\n          />\n\n          <button mat-icon-button matSuffix type=\"button\" (click)=\"togglePassword()\">\n            <mat-icon>{{ showPassword() ? 'visibility_off' : 'visibility' }}</mat-icon>\n          </button>\n\n          @if (loginForm.controls.password.hasError('required') && loginForm.controls.password.touched) {\n            <mat-error>Password is required.</mat-error>\n          }\n\n          @if (loginForm.controls.password.hasError('minlength') && loginForm.controls.password.touched) {\n            <mat-error>Minimum 8 characters.</mat-error>\n          }\n        </mat-form-field>\n\n        <div class=\"flex items-center justify-between\">\n          <mat-checkbox [checked]=\"rememberMe()\" (change)=\"toggleRemember()\">\n            Remember me\n          </mat-checkbox>\n\n          <a href=\"#\" class=\"text-sm font-medium text-rose-900 transition hover:text-rose-700\">\n            Forgot password?\n          </a>\n        </div>\n\n        <button\n          mat-flat-button\n          color=\"primary\"\n          class=\"h-12 w-full rounded-xl bg-rose-900 text-base font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-rose-800 active:scale-[0.98]\"\n          [disabled]=\"loginForm.invalid || loading()\"\n        >\n          @if (loading()) {\n            <mat-spinner diameter=\"22\"></mat-spinner>\n          } @else {\n            Sign In\n          }\n        </button>\n      </form>\n\n      <div class=\"my-8 flex items-center\">\n        <div class=\"h-px flex-1 bg-stone-200\"></div>\n        <span class=\"mx-4 text-sm text-stone-400\">OR</span>\n        <div class=\"h-px flex-1 bg-stone-200\"></div>\n      </div>\n\n      <p class=\"text-center text-sm text-stone-500\">\n        Don't have an account?\n        <a href=\"#\" class=\"font-semibold text-rose-900 hover:text-rose-700\">Create one</a>\n      </p>\n    </mat-card-content>\n  </mat-card>\n</div>\n", styles: [":host {\n  display: block;\n  min-height: 100vh;\n  animation: pageFade 0.45s ease;\n}\n\n.login-shell {\n  background:\n    radial-gradient(circle at top left, rgba(190, 18, 60, 0.08), transparent 34%),\n    radial-gradient(circle at bottom right, rgba(120, 53, 15, 0.08), transparent 30%),\n    linear-gradient(180deg, #fafaf9 0%, #f5f5f4 100%);\n}\n\n.login-card {\n  opacity: 0;\n  transform: translateY(24px) scale(0.985);\n  animation: cardEntrance 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;\n  transition: transform 0.22s ease, box-shadow 0.22s ease;\n}\n\n.login-card:hover {\n  transform: translateY(-3px);\n}\n\n.login-card :is(h1, p, form, .my-8, .text-center) {\n  opacity: 0;\n  transform: translateY(10px);\n  animation: fadeUp 0.45s ease forwards;\n}\n\n.login-card h1 {\n  animation-delay: 0.08s;\n}\n\n.login-card p {\n  animation-delay: 0.16s;\n}\n\n.login-card form {\n  animation-delay: 0.24s;\n}\n\n.login-card .my-8 {\n  animation-delay: 0.32s;\n}\n\n.login-card .text-center:last-child {\n  animation-delay: 0.4s;\n}\n\n.mat-mdc-form-field {\n  transition: transform 0.18s ease, filter 0.2s ease;\n}\n\n.mat-mdc-form-field:hover {\n  transform: translateY(-1px);\n}\n\nbutton[mat-flat-button] {\n  transition: transform 0.18s ease, filter 0.2s ease;\n}\n\nbutton[mat-flat-button]:hover {\n  transform: translateY(-2px);\n}\n\nbutton[mat-flat-button]:active {\n  transform: scale(0.985);\n}\n\na {\n  transition: color 0.2s ease, opacity 0.2s ease;\n}\n\na:hover {\n  opacity: 0.8;\n}\n\nmat-spinner {\n  margin: auto;\n}\n\n@keyframes pageFade {\n  from {\n    opacity: 0;\n  }\n  to {\n    opacity: 1;\n  }\n}\n\n@keyframes cardEntrance {\n  from {\n    opacity: 0;\n    transform: translateY(24px) scale(0.985);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0) scale(1);\n  }\n}\n\n@keyframes fadeUp {\n  from {\n    opacity: 0;\n    transform: translateY(10px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n\n@media (max-width: 640px) {\n  .login-card {\n    margin: 20px;\n    border-radius: 24px;\n  }\n}\n"] }]
    }], () => [], null); })();
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassDebugInfo(LoginPageComponent, { className: "LoginPageComponent", filePath: "src/app/pages/login-page.component.ts", lineNumber: 35 }); })();
