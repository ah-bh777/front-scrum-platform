import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { DOCUMENT } from '@angular/common';
import { Router } from '@angular/router';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../auth/auth.service';
import * as i0 from "@angular/core";
import * as i1 from "@angular/material/sidenav";
import * as i2 from "@angular/material/button";
import * as i3 from "@angular/material/icon";
import * as i4 from "@angular/material/menu";
import * as i5 from "@angular/material/badge";
import * as i6 from "@angular/material/divider";
import * as i7 from "@angular/material/tooltip";
const _c0 = () => ({ exact: true });
const _c1 = a0 => ({ exact: a0 });
const _forTrack0 = ($index, $item) => $item.id;
function AppLayoutComponent_Conditional_58_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "span", 26)(1, "span", 36);
    i0.ɵɵtext(2);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "span", 37);
    i0.ɵɵtext(4, "Enterprise Workspace");
    i0.ɵɵelementEnd()();
} if (rf & 2) {
    const ctx_r2 = i0.ɵɵnextContext();
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(ctx_r2.workspaceName);
} }
function AppLayoutComponent_Conditional_59_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelement(0, "div", 27);
} }
function AppLayoutComponent_Conditional_65_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "span");
    i0.ɵɵtext(1, "Dashboard");
    i0.ɵɵelementEnd();
} }
function AppLayoutComponent_For_67_Conditional_4_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "span");
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const group_r5 = i0.ɵɵnextContext().$implicit;
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(group_r5.label);
} }
function AppLayoutComponent_For_67_Conditional_5_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "mat-icon", 40);
    i0.ɵɵtext(1, "expand_more");
    i0.ɵɵelementEnd();
} }
function AppLayoutComponent_For_67_For_9_Conditional_3_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "span");
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const child_r7 = i0.ɵɵnextContext().$implicit;
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(child_r7.label);
} }
function AppLayoutComponent_For_67_For_9_Template(rf, ctx) { if (rf & 1) {
    const _r6 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "a", 44);
    i0.ɵɵlistener("click", function AppLayoutComponent_For_67_For_9_Template_a_click_0_listener() { i0.ɵɵrestoreView(_r6); const ctx_r2 = i0.ɵɵnextContext(2); return i0.ɵɵresetView(ctx_r2.closeDrawerOnMobile()); });
    i0.ɵɵelementStart(1, "mat-icon");
    i0.ɵɵtext(2);
    i0.ɵɵelementEnd();
    i0.ɵɵconditionalCreate(3, AppLayoutComponent_For_67_For_9_Conditional_3_Template, 2, 1, "span");
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const child_r7 = ctx.$implicit;
    const ɵ$index_142_r8 = ctx.$index;
    const ctx_r2 = i0.ɵɵnextContext(2);
    i0.ɵɵstyleProp("--nav-index", ɵ$index_142_r8);
    i0.ɵɵproperty("routerLink", child_r7.route)("routerLinkActiveOptions", i0.ɵɵpureFunction1(6, _c1, child_r7.exact ?? false));
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(child_r7.icon);
    i0.ɵɵadvance();
    i0.ɵɵconditional(!ctx_r2.compactNavigation() ? 3 : -1);
} }
function AppLayoutComponent_For_67_Template(rf, ctx) { if (rf & 1) {
    const _r4 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "section", 38)(1, "button", 39);
    i0.ɵɵlistener("click", function AppLayoutComponent_For_67_Template_button_click_1_listener() { const group_r5 = i0.ɵɵrestoreView(_r4).$implicit; const ctx_r2 = i0.ɵɵnextContext(); return i0.ɵɵresetView(ctx_r2.toggleGroup(group_r5.id)); });
    i0.ɵɵelementStart(2, "mat-icon");
    i0.ɵɵtext(3);
    i0.ɵɵelementEnd();
    i0.ɵɵconditionalCreate(4, AppLayoutComponent_For_67_Conditional_4_Template, 2, 1, "span");
    i0.ɵɵconditionalCreate(5, AppLayoutComponent_For_67_Conditional_5_Template, 2, 0, "mat-icon", 40);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "div", 41)(7, "div", 42);
    i0.ɵɵrepeaterCreate(8, AppLayoutComponent_For_67_For_9_Template, 4, 8, "a", 43, _forTrack0);
    i0.ɵɵelementEnd()()();
} if (rf & 2) {
    const group_r5 = ctx.$implicit;
    const ɵ$index_122_r9 = ctx.$index;
    const ctx_r2 = i0.ɵɵnextContext();
    i0.ɵɵstyleProp("--nav-index", ɵ$index_122_r9);
    i0.ɵɵclassProp("expanded", ctx_r2.isGroupExpanded(group_r5.id));
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(group_r5.icon);
    i0.ɵɵadvance();
    i0.ɵɵconditional(!ctx_r2.compactNavigation() ? 4 : -1);
    i0.ɵɵadvance();
    i0.ɵɵconditional(!ctx_r2.compactNavigation() ? 5 : -1);
    i0.ɵɵadvance(3);
    i0.ɵɵrepeater(group_r5.children);
} }
function AppLayoutComponent_Conditional_72_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "span");
    i0.ɵɵtext(1, "Logout");
    i0.ɵɵelementEnd();
} }
export class AppLayoutComponent {
    breakpointObserver = inject(BreakpointObserver);
    document = inject(DOCUMENT);
    auth = inject(AuthService);
    router = inject(Router);
    workspaceName = 'Front Scrum Platform';
    userName = 'Avery Parker';
    userRole = 'Product Owner';
    notificationCount = 8;
    searchQuery = signal('', /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "searchQuery" }] : /* istanbul ignore next */ []));
    collapsed = signal(false, /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "collapsed" }] : /* istanbul ignore next */ []));
    mobileDrawerOpen = signal(false, /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "mobileDrawerOpen" }] : /* istanbul ignore next */ []));
    theme = signal(this.readStoredTheme(), /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "theme" }] : /* istanbul ignore next */ []));
    expandedGroups = signal({
        workspace: true,
        ceremonies: false,
        reports: false,
        settings: false
    }, /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "expandedGroups" }] : /* istanbul ignore next */ []));
    navItems = [
        {
            id: 'workspace',
            label: 'Workspace',
            icon: 'workspaces',
            children: [
                {
                    id: 'my-workspace',
                    label: 'My Workspace',
                    icon: 'space_dashboard',
                    route: '/dashboard/my-workspace',
                    exact: true
                }
            ]
        },
        {
            id: 'ceremonies',
            label: 'Ceremonies',
            icon: 'event_note',
            children: [
                {
                    id: 'sprint-planning',
                    label: 'Sprint Planning',
                    icon: 'event_note',
                    route: '/dashboard/sprint-planning',
                    exact: true
                },
                {
                    id: 'planning-poker',
                    label: 'Planning Poker',
                    icon: 'casino',
                    route: '/dashboard/planning-poker',
                    exact: true
                },
                {
                    id: 'daily-scrum',
                    label: 'Daily Scrum',
                    icon: 'groups',
                    route: '/dashboard/daily-scrum',
                    exact: true
                },
                {
                    id: 'retrospectives',
                    label: 'Retrospectives',
                    icon: 'repeat',
                    route: '/dashboard/retrospectives',
                    exact: true
                },
                {
                    id: 'action-items',
                    label: 'Action Items',
                    icon: 'checklist',
                    route: '/dashboard/action-items',
                    exact: true
                }
            ]
        },
        {
            id: 'reports',
            label: 'Reports',
            icon: 'bar_chart',
            children: [
                {
                    id: 'reports',
                    label: 'Reports',
                    icon: 'bar_chart',
                    route: '/dashboard/reports',
                    exact: true
                }
            ]
        },
        {
            id: 'settings',
            label: 'Settings',
            icon: 'settings',
            children: [
                {
                    id: 'settings',
                    label: 'Settings',
                    icon: 'settings',
                    route: '/dashboard/settings',
                    exact: true
                }
            ]
        }
    ];
    isHandset = signal(false, /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "isHandset" }] : /* istanbul ignore next */ []));
    drawerMode = computed(() => (this.isHandset() ? 'over' : 'side'), /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "drawerMode" }] : /* istanbul ignore next */ []));
    drawerOpened = computed(() => (this.isHandset() ? this.mobileDrawerOpen() : true), /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "drawerOpened" }] : /* istanbul ignore next */ []));
    compactNavigation = computed(() => this.collapsed() && !this.isHandset(), /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "compactNavigation" }] : /* istanbul ignore next */ []));
    shellWidth = computed(() => {
        if (this.isHandset()) {
            return 'min(85vw, 16.5rem)';
        }
        return this.collapsed() ? '72px' : '250px';
    }, /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "shellWidth" }] : /* istanbul ignore next */ []));
    drawerToggleLabel = computed(() => this.isHandset()
        ? 'Open workspace navigation'
        : this.collapsed()
            ? 'Expand workspace navigation'
            : 'Collapse workspace navigation', /* @ts-ignore */
    ...(ngDevMode ? [{ debugName: "drawerToggleLabel" }] : /* istanbul ignore next */ []));
    constructor() {
        this.breakpointObserver
            .observe([Breakpoints.Handset, Breakpoints.Tablet])
            .pipe(takeUntilDestroyed())
            .subscribe((state) => {
            const isHandset = state.breakpoints[Breakpoints.Handset];
            const isTablet = state.breakpoints[Breakpoints.Tablet];
            this.isHandset.set(isHandset);
            this.collapsed.set(!isHandset && isTablet);
            if (isHandset) {
                this.mobileDrawerOpen.set(false);
            }
        });
        effect(() => {
            const mode = this.theme();
            this.document.documentElement.setAttribute('data-theme', mode);
            this.document.documentElement.style.colorScheme = mode;
            try {
                localStorage.setItem('front-scrum-platform-theme', mode);
            }
            catch {
                // Storage can be unavailable in restricted browser contexts.
            }
        });
    }
    readStoredTheme() {
        try {
            return localStorage.getItem('front-scrum-platform-theme') === 'dark' ? 'dark' : 'light';
        }
        catch {
            return 'light';
        }
    }
    toggleDrawer() {
        if (this.isHandset()) {
            this.mobileDrawerOpen.update((v) => !v);
            return;
        }
        this.collapsed.update((v) => !v);
    }
    toggleTheme() {
        this.theme.update((v) => (v === 'light' ? 'dark' : 'light'));
    }
    updateSearch(value) {
        this.searchQuery.set(value);
    }
    closeDrawerOnMobile() {
        if (this.isHandset()) {
            this.mobileDrawerOpen.set(false);
        }
    }
    toggleGroup(groupId) {
        this.expandedGroups.update((groups) => ({
            ...groups,
            [groupId]: !groups[groupId]
        }));
    }
    isGroupExpanded(groupId) {
        return this.expandedGroups()[groupId] ?? false;
    }
    signOut() {
        this.auth.signOut();
        void this.router.navigateByUrl('/login', { replaceUrl: true });
    }
    static ɵfac = function AppLayoutComponent_Factory(__ngFactoryType__) { return new (__ngFactoryType__ || AppLayoutComponent)(); };
    static ɵcmp = /*@__PURE__*/ i0.ɵɵdefineComponent({ type: AppLayoutComponent, selectors: [["app-layout"]], decls: 76, vars: 26, consts: [["searchInput", ""], ["profileMenu", "matMenu"], [1, "layout-shell"], [1, "shell-frame"], [1, "topbar-surface"], ["aria-label", "Search workspace", 1, "search-shell"], ["type", "search", "placeholder", "Search projects...", 3, "input", "value"], [1, "topbar-actions"], ["mat-icon-button", "", "type", "button", "matBadgeColor", "primary", "matBadgeSize", "small", "matBadgeOverlap", "false", "aria-label", "Notifications", "matTooltip", "Notifications", 1, "round-action", 3, "matBadge"], ["mat-icon-button", "", "type", "button", "aria-label", "Switch theme", 1, "theme-button", 3, "click", "matTooltip"], ["mat-icon-button", "", "type", "button", "aria-label", "Open profile menu", 1, "profile-button", 3, "matMenuTriggerFor"], ["aria-hidden", "true", 1, "profile-avatar"], ["xPosition", "before", 1, "profile-menu-panel"], [1, "profile-menu-header"], ["aria-hidden", "true", 1, "profile-menu-avatar"], [1, "profile-menu-copy"], [1, "profile-menu-name"], [1, "profile-menu-role"], ["mat-menu-item", "", "type", "button"], ["mat-menu-item", "", "type", "button", 3, "click"], ["autosize", "", 1, "workspace-shell"], [1, "sidebar-surface", 3, "closedStart", "mode", "opened"], [1, "sidebar-inner"], [1, "sidebar-logo-area"], ["type", "button", "aria-label", "Toggle navigation drawer", 1, "sidebar-brand", 3, "click", "matTooltip"], ["aria-hidden", "true", 1, "sidebar-brand-mark"], [1, "sidebar-brand-copy"], [1, "logo-divider"], ["aria-label", "Primary navigation", 1, "nav-section"], [1, "nav-sections"], ["routerLink", "/dashboard", "routerLinkActive", "is-active", 1, "nav-link", "nav-link-root", 3, "click", "routerLinkActiveOptions"], [1, "nav-group", 3, "expanded", "--nav-index"], [1, "sidebar-footer"], ["mat-stroked-button", "", "type", "button", 1, "logout-button", 3, "click"], [1, "content-shell"], [1, "content-surface"], [1, "brand-name"], [1, "brand-subtitle"], [1, "nav-group"], ["type", "button", 1, "nav-link", "nav-group-button", 3, "click"], [1, "nav-chevron"], [1, "nav-children-viewport"], [1, "nav-children"], ["routerLinkActive", "is-active", 1, "nav-link", "nav-child-link", 3, "--nav-index", "routerLink", "routerLinkActiveOptions"], ["routerLinkActive", "is-active", 1, "nav-link", "nav-child-link", 3, "click", "routerLink", "routerLinkActiveOptions"]], template: function AppLayoutComponent_Template(rf, ctx) { if (rf & 1) {
            const _r1 = i0.ɵɵgetCurrentView();
            i0.ɵɵelementStart(0, "div", 2)(1, "div", 3)(2, "header", 4)(3, "label", 5)(4, "mat-icon");
            i0.ɵɵtext(5, "search");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(6, "input", 6, 0);
            i0.ɵɵlistener("input", function AppLayoutComponent_Template_input_input_6_listener() { i0.ɵɵrestoreView(_r1); const searchInput_r2 = i0.ɵɵreference(7); return i0.ɵɵresetView(ctx.updateSearch(searchInput_r2.value)); });
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(8, "div", 7)(9, "button", 8)(10, "mat-icon");
            i0.ɵɵtext(11, "notifications");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(12, "button", 9);
            i0.ɵɵlistener("click", function AppLayoutComponent_Template_button_click_12_listener() { return ctx.toggleTheme(); });
            i0.ɵɵelementStart(13, "mat-icon");
            i0.ɵɵtext(14);
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(15, "button", 10)(16, "span", 11);
            i0.ɵɵtext(17);
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(18, "mat-menu", 12, 1)(20, "div", 13)(21, "div", 14);
            i0.ɵɵtext(22);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(23, "div", 15)(24, "div", 16);
            i0.ɵɵtext(25);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(26, "div", 17);
            i0.ɵɵtext(27);
            i0.ɵɵelementEnd()()();
            i0.ɵɵelement(28, "mat-divider");
            i0.ɵɵelementStart(29, "button", 18)(30, "mat-icon");
            i0.ɵɵtext(31, "person");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(32, "span");
            i0.ɵɵtext(33, "Profile");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(34, "button", 18)(35, "mat-icon");
            i0.ɵɵtext(36, "settings");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(37, "span");
            i0.ɵɵtext(38, "Account Settings");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(39, "button", 18)(40, "mat-icon");
            i0.ɵɵtext(41, "tune");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(42, "span");
            i0.ɵɵtext(43, "Preferences");
            i0.ɵɵelementEnd()();
            i0.ɵɵelement(44, "mat-divider");
            i0.ɵɵelementStart(45, "button", 19);
            i0.ɵɵlistener("click", function AppLayoutComponent_Template_button_click_45_listener() { return ctx.signOut(); });
            i0.ɵɵelementStart(46, "mat-icon");
            i0.ɵɵtext(47, "logout");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(48, "span");
            i0.ɵɵtext(49, "Logout");
            i0.ɵɵelementEnd()()()()();
            i0.ɵɵelementStart(50, "mat-sidenav-container", 20)(51, "mat-sidenav", 21);
            i0.ɵɵlistener("closedStart", function AppLayoutComponent_Template_mat_sidenav_closedStart_51_listener() { return ctx.mobileDrawerOpen.set(false); });
            i0.ɵɵelementStart(52, "div", 22)(53, "div", 23)(54, "button", 24);
            i0.ɵɵlistener("click", function AppLayoutComponent_Template_button_click_54_listener() { return ctx.toggleDrawer(); });
            i0.ɵɵelementStart(55, "span", 25)(56, "mat-icon");
            i0.ɵɵtext(57, "dashboard_customize");
            i0.ɵɵelementEnd()();
            i0.ɵɵconditionalCreate(58, AppLayoutComponent_Conditional_58_Template, 5, 1, "span", 26);
            i0.ɵɵelementEnd();
            i0.ɵɵconditionalCreate(59, AppLayoutComponent_Conditional_59_Template, 1, 0, "div", 27);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(60, "nav", 28)(61, "div", 29)(62, "a", 30);
            i0.ɵɵlistener("click", function AppLayoutComponent_Template_a_click_62_listener() { return ctx.closeDrawerOnMobile(); });
            i0.ɵɵelementStart(63, "mat-icon");
            i0.ɵɵtext(64, "space_dashboard");
            i0.ɵɵelementEnd();
            i0.ɵɵconditionalCreate(65, AppLayoutComponent_Conditional_65_Template, 2, 0, "span");
            i0.ɵɵelementEnd();
            i0.ɵɵrepeaterCreate(66, AppLayoutComponent_For_67_Template, 10, 7, "section", 31, _forTrack0);
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(68, "div", 32)(69, "button", 33);
            i0.ɵɵlistener("click", function AppLayoutComponent_Template_button_click_69_listener() { return ctx.signOut(); });
            i0.ɵɵelementStart(70, "mat-icon");
            i0.ɵɵtext(71, "logout");
            i0.ɵɵelementEnd();
            i0.ɵɵconditionalCreate(72, AppLayoutComponent_Conditional_72_Template, 2, 0, "span");
            i0.ɵɵelementEnd()()()();
            i0.ɵɵelementStart(73, "mat-sidenav-content", 34)(74, "section", 35);
            i0.ɵɵelement(75, "router-outlet");
            i0.ɵɵelementEnd()()()()();
        } if (rf & 2) {
            const profileMenu_r10 = i0.ɵɵreference(19);
            i0.ɵɵclassProp("dark-theme", ctx.theme() === "dark");
            i0.ɵɵadvance(6);
            i0.ɵɵproperty("value", ctx.searchQuery());
            i0.ɵɵadvance(3);
            i0.ɵɵproperty("matBadge", ctx.notificationCount);
            i0.ɵɵadvance(3);
            i0.ɵɵproperty("matTooltip", ctx.theme() === "dark" ? "Switch to light mode" : "Switch to dark mode");
            i0.ɵɵadvance(2);
            i0.ɵɵtextInterpolate(ctx.theme() === "dark" ? "dark_mode" : "light_mode");
            i0.ɵɵadvance();
            i0.ɵɵproperty("matMenuTriggerFor", profileMenu_r10);
            i0.ɵɵadvance(2);
            i0.ɵɵtextInterpolate2(" ", ctx.userName.charAt(0), "", ctx.userName.split(" ")[1]?.charAt(0) ?? "", " ");
            i0.ɵɵadvance(5);
            i0.ɵɵtextInterpolate2(" ", ctx.userName.charAt(0), "", ctx.userName.split(" ")[1]?.charAt(0) ?? "", " ");
            i0.ɵɵadvance(3);
            i0.ɵɵtextInterpolate(ctx.userName);
            i0.ɵɵadvance(2);
            i0.ɵɵtextInterpolate(ctx.userRole);
            i0.ɵɵadvance(24);
            i0.ɵɵstyleProp("width", ctx.shellWidth());
            i0.ɵɵclassProp("collapsed", ctx.compactNavigation());
            i0.ɵɵproperty("mode", ctx.drawerMode())("opened", ctx.drawerOpened());
            i0.ɵɵadvance(3);
            i0.ɵɵproperty("matTooltip", ctx.drawerToggleLabel());
            i0.ɵɵadvance(4);
            i0.ɵɵconditional(!ctx.compactNavigation() ? 58 : -1);
            i0.ɵɵadvance();
            i0.ɵɵconditional(!ctx.compactNavigation() ? 59 : -1);
            i0.ɵɵadvance(3);
            i0.ɵɵproperty("routerLinkActiveOptions", i0.ɵɵpureFunction0(25, _c0));
            i0.ɵɵadvance(3);
            i0.ɵɵconditional(!ctx.compactNavigation() ? 65 : -1);
            i0.ɵɵadvance();
            i0.ɵɵrepeater(ctx.navItems);
            i0.ɵɵadvance(6);
            i0.ɵɵconditional(!ctx.compactNavigation() ? 72 : -1);
        } }, dependencies: [RouterOutlet,
            RouterLink,
            RouterLinkActive,
            MatSidenavModule, i1.MatSidenav, i1.MatSidenavContainer, i1.MatSidenavContent, MatButtonModule, i2.MatButton, i2.MatIconButton, MatIconModule, i3.MatIcon, MatMenuModule, i4.MatMenu, i4.MatMenuItem, i4.MatMenuTrigger, MatBadgeModule, i5.MatBadge, MatDividerModule, i6.MatDivider, MatTooltipModule, i7.MatTooltip], styles: ["[_nghost-%COMP%] {\n  display: block;\n  min-height: 100vh;\n}\n\n.layout-shell[_ngcontent-%COMP%] {\n  --shell-background:\n    radial-gradient(circle at top left, rgba(190, 18, 60, 0.08), transparent 34%),\n    radial-gradient(circle at bottom right, rgba(120, 113, 108, 0.08), transparent 30%),\n    #f6f2f3;\n  --shell-surface: rgba(255, 255, 255, 0.98);\n  --shell-border: rgba(214, 211, 209, 0.95);\n  --shell-text: #2d2025;\n  --shell-muted: #74606b;\n  --shell-faint: #a38d95;\n  --shell-primary: #7f1d3a;\n  --shell-hover-soft: #f5e7ec;\n  --shell-active-soft: #edd5df;\n  --shell-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);\n  \n  min-height: 100vh;\n  padding: 16px;\n  background: var(--shell-background);\n  color: var(--shell-text);\n}\n\n.layout-shell.dark-theme[_ngcontent-%COMP%] {\n  --shell-background:\n    radial-gradient(circle at top left, rgba(190, 18, 60, 0.12), transparent 36%),\n    linear-gradient(180deg, #111111 0%, #1c1917 100%);\n  --shell-surface: rgba(28, 25, 23, 0.98);\n  --shell-border: rgba(245, 245, 244, 0.12);\n  --shell-text: #fafaf9;\n  --shell-muted: #d6d3d1;\n  --shell-faint: #a8a29e;\n  --shell-primary: #fb7185;\n  --shell-hover-soft: rgba(255, 228, 230, 0.08);\n  --shell-active-soft: rgba(251, 113, 133, 0.2);\n  --shell-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);\n}\n\n.shell-frame[_ngcontent-%COMP%] {\n  display: grid;\n  grid-template-rows: auto minmax(0, 1fr);\n  gap: 16px;\n  min-height: calc(100vh - 32px);\n}\n\n\n.topbar-surface[_ngcontent-%COMP%] {\n  display: grid;\n  grid-template-columns: minmax(0, 420px) 1fr auto;\n  align-items: center;\n  gap: 16px;\n  min-height: 72px;\n  padding: 0 32px;\n  border: 1px solid var(--shell-border);\n  border-radius: 22px;\n  background: var(--shell-surface);\n  box-shadow: var(--shell-shadow);\n}\n\n.search-shell[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  height: 48px;\n  max-width: 420px;\n  padding: 0 16px;\n  border-radius: 18px;\n  background: #f5f5f4;\n  color: var(--shell-faint);\n}\n\n.search-shell[_ngcontent-%COMP%]:hover, \n.search-shell[_ngcontent-%COMP%]:focus-within {\n  background: #fff;\n  box-shadow: var(--shell-shadow);\n}\n\n.search-shell[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] { color: var(--shell-faint); }\n.search-shell[_ngcontent-%COMP%]   input[_ngcontent-%COMP%] {\n  width: 100%;\n  border: 0;\n  background: transparent;\n  color: var(--shell-text);\n  outline: none;\n}\n\n.topbar-actions[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  justify-self: end;\n  margin-left: auto;\n}\n\n.round-action[_ngcontent-%COMP%], \n.theme-button[_ngcontent-%COMP%], \n.profile-button[_ngcontent-%COMP%] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 40px;\n  height: 40px;\n  padding: 0;\n  border-radius: 999px;\n  background: #f5f5f4;\n  color: var(--shell-primary);\n  border: none;\n  cursor: pointer;\n}\n\n.round-action[_ngcontent-%COMP%]:hover, \n.theme-button[_ngcontent-%COMP%]:hover, \n.profile-button[_ngcontent-%COMP%]:hover {\n  background: var(--shell-hover-soft);\n}\n\n.profile-avatar[_ngcontent-%COMP%] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 100%;\n  height: 100%;\n  border-radius: 999px;\n  background: linear-gradient(135deg, #7f1d3a 0%, #be123c 100%);\n  color: #fff;\n  font-size: 0.78rem;\n  font-weight: 800;\n}\n\n\n.workspace-shell[_ngcontent-%COMP%] {\n  min-height: 0;\n  height: calc(100vh - 32px - 72px);\n  background: transparent;\n}\n\n.sidebar-surface[_ngcontent-%COMP%] {\n  border: 1px solid var(--shell-border);\n  border-radius: 24px;\n  background: var(--shell-surface);\n  box-shadow: var(--shell-shadow);\n  overflow-x: hidden;\n}\n\n.sidebar-inner[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  height: 100%;\n  padding: 18px 14px 14px;\n}\n\n.sidebar-logo-area[_ngcontent-%COMP%] {\n  display: grid;\n  gap: 10px;\n  min-height: 90px;\n  padding: 6px 6px 14px;\n}\n\n.logo-divider[_ngcontent-%COMP%] {\n  height: 1px;\n  background: var(--shell-border);\n}\n\n.sidebar-brand[_ngcontent-%COMP%] {\n  display: grid;\n  grid-template-columns: auto 1fr;\n  align-items: center;\n  gap: 12px;\n  width: 100%;\n  min-height: 56px;\n  padding: 0;\n  border-radius: 18px;\n  text-align: left;\n  background: transparent;\n  border: none;\n  cursor: pointer;\n}\n\n.sidebar-brand-mark[_ngcontent-%COMP%] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 56px;\n  height: 56px;\n  border-radius: 18px;\n  background: linear-gradient(135deg, #7f1d3a 0%, #be123c 100%);\n  color: #fff;\n}\n\n.sidebar-brand-copy[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n}\n.brand-name[_ngcontent-%COMP%] { font-weight: 800; font-size: 0.98rem; }\n.brand-subtitle[_ngcontent-%COMP%] { color: var(--shell-muted); font-size: 0.78rem; }\n\n\n.nav-section[_ngcontent-%COMP%] {\n  display: flex;\n  flex: 1;\n  flex-direction: column;\n  overflow-y: auto;\n}\n\n.nav-group[_ngcontent-%COMP%] {\n  padding-top: 16px;\n  border-top: 1px solid rgba(214, 211, 209, 0.75);\n}\n.nav-group[_ngcontent-%COMP%]:first-child { padding-top: 0; border-top: 0; }\n\n.nav-link[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  min-height: 42px;\n  padding: 0 14px;\n  margin-bottom: 4px;\n  border-radius: 14px;\n  color: var(--shell-muted);\n  font-size: 0.875rem;\n  font-weight: 500;\n  text-decoration: none;\n  border: none;\n  cursor: pointer;\n}\n\n.nav-link[_ngcontent-%COMP%]:hover {\n  background: var(--shell-hover-soft);\n  color: var(--shell-primary);\n}\n\n.nav-link.is-active[_ngcontent-%COMP%] {\n  background: var(--shell-active-soft);\n  color: var(--shell-primary);\n}\n\n.nav-link[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  width: 20px;\n  height: 20px;\n  font-size: 20px;\n}\n\n.nav-link.is-active[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%], \n.nav-link[_ngcontent-%COMP%]:hover   mat-icon[_ngcontent-%COMP%] {\n  color: var(--shell-primary);\n}\n\n.nav-group-button[_ngcontent-%COMP%] {\n  width: 100%;\n  background: transparent;\n  font-weight: 600;\n}\n\n.nav-chevron[_ngcontent-%COMP%] { margin-left: auto; }\n.nav-group.expanded[_ngcontent-%COMP%]   .nav-chevron[_ngcontent-%COMP%] { transform: rotate(180deg); }\n\n.nav-children-viewport[_ngcontent-%COMP%] {\n  display: none; \n}\n.nav-group.expanded[_ngcontent-%COMP%]   .nav-children-viewport[_ngcontent-%COMP%] {\n  display: block; \n}\n\n.nav-children[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  padding: 4px 0 8px 12px;\n}\n\n\n.sidebar-surface.collapsed[_ngcontent-%COMP%]   .sidebar-inner[_ngcontent-%COMP%] {\n  padding: 18px 5px 18px; \n}\n\n\n.sidebar-surface.collapsed[_ngcontent-%COMP%]   .sidebar-brand-copy[_ngcontent-%COMP%], \n.sidebar-surface.collapsed[_ngcontent-%COMP%]   .nav-link[_ngcontent-%COMP%]   span[_ngcontent-%COMP%], \n.sidebar-surface.collapsed[_ngcontent-%COMP%]   .logout-button[_ngcontent-%COMP%]   span[_ngcontent-%COMP%] {\n  display: none;\n}\n\n\n.sidebar-surface.collapsed[_ngcontent-%COMP%]   .sidebar-brand[_ngcontent-%COMP%] {\n  display: flex;\n  justify-content: center;\n  padding: 0;\n}\n\n.sidebar-surface.collapsed[_ngcontent-%COMP%]   .sidebar-brand-mark[_ngcontent-%COMP%] {\n  \n  width: 46px;\n  height: 46px;\n  min-width: 46px;\n}\n\n\n.sidebar-surface.collapsed[_ngcontent-%COMP%]   .nav-link[_ngcontent-%COMP%] {\n  justify-content: center;\n  padding: 0;\n  gap: 0;\n}\n\n.sidebar-surface.collapsed[_ngcontent-%COMP%]   .nav-chevron[_ngcontent-%COMP%] {\n  display: none;\n}\n\n.sidebar-surface.collapsed[_ngcontent-%COMP%]   .nav-children[_ngcontent-%COMP%] {\n  padding-left: 0; \n}\n\n\n.sidebar-surface.collapsed[_ngcontent-%COMP%]   .logout-button[_ngcontent-%COMP%] {\n  justify-content: center;\n  padding: 0;\n}\n\n.sidebar-surface.collapsed[_ngcontent-%COMP%]   .logout-button[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  margin: 0; \n}\n\n\n.sidebar-footer[_ngcontent-%COMP%] {\n  margin-top: auto;\n  padding-top: 16px;\n}\n\n.logout-button[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  width: 100%;\n  min-height: 42px;\n  padding: 0 16px;\n  border-radius: 16px;\n  border: 1px solid var(--shell-border);\n  background: #f5f5f4;\n  color: var(--shell-muted);\n  cursor: pointer;\n}\n\n.logout-button[_ngcontent-%COMP%]:hover {\n  background: #fff7ed;\n  color: var(--shell-primary);\n}\n.logout-button[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] { margin-right: 10px; }\n\n\n.content-surface[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  min-height: 100%;\n  padding: 24px;\n  border: 1px solid var(--shell-border);\n  border-radius: 24px;\n  background: var(--shell-surface);\n  box-shadow: var(--shell-shadow);\n  overflow: hidden;\n}\n\n.content-surface[_ngcontent-%COMP%]    > router-outlet[_ngcontent-%COMP%] { display: block; }\n\n\n  .mat-badge-content {\n  background-color: #7f1d3a !important;\n  color: white !important;\n  font-family: inherit !important;\n  font-weight: 700 !important;\n  font-size: 9px !important;\n}\n\n  .profile-menu-panel.mat-mdc-menu-panel {\n  border-radius: 18px !important;\n  border: 1px solid var(--shell-border) !important;\n  padding: 8px !important;\n  box-shadow: var(--shell-shadow) !important;\n}\n\n  .profile-menu-panel .mat-mdc-menu-content { padding: 0 !important; }\n  .profile-menu-panel .mat-mdc-menu-item {\n  border-radius: 12px !important;\n  min-height: 44px !important;\n  color: var(--shell-text) !important;\n}\n\n.profile-menu-header[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 8px 12px 10px;\n}\n.profile-menu-avatar[_ngcontent-%COMP%] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 52px;\n  height: 52px;\n  border-radius: 18px;\n  background: linear-gradient(135deg, #7f1d3a 0%, #be123c 100%);\n  color: #fff;\n  font-weight: 800;\n}\n.profile-menu-copy[_ngcontent-%COMP%] { display: grid; gap: 2px; }\n.profile-menu-name[_ngcontent-%COMP%] { font-weight: 800; }\n.profile-menu-role[_ngcontent-%COMP%] { color: var(--shell-muted); font-size: 0.75rem; }\n\n\n@media (max-width: 1100px) {\n  .topbar-surface[_ngcontent-%COMP%] {\n    grid-template-columns: minmax(0, 1fr) auto;\n    padding-inline: 20px;\n  }\n  .search-shell[_ngcontent-%COMP%] { max-width: none; }\n}\n\n@media (max-width: 860px) {\n  .layout-shell[_ngcontent-%COMP%] { padding: 12px; }\n  .shell-frame[_ngcontent-%COMP%] {\n    gap: 12px;\n    min-height: calc(100vh - 24px);\n  }\n  .topbar-surface[_ngcontent-%COMP%] {\n    grid-template-columns: 1fr;\n    gap: 10px;\n    padding-inline: 16px;\n  }\n  .topbar-actions[_ngcontent-%COMP%] {\n    justify-self: stretch;\n    justify-content: flex-end;\n  }\n  .content-surface[_ngcontent-%COMP%] { padding: 16px; }\n  .workspace-shell[_ngcontent-%COMP%] { height: calc(100vh - 24px - 72px); }\n}"] });
}
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassMetadata(AppLayoutComponent, [{
        type: Component,
        args: [{ selector: 'app-layout', standalone: true, imports: [
                    RouterOutlet,
                    RouterLink,
                    RouterLinkActive,
                    MatSidenavModule,
                    MatButtonModule,
                    MatIconModule,
                    MatMenuModule,
                    MatBadgeModule,
                    MatDividerModule,
                    MatTooltipModule
                ], changeDetection: ChangeDetectionStrategy.OnPush, template: "<div class=\"layout-shell\" [class.dark-theme]=\"theme() === 'dark'\">\n  <div class=\"shell-frame\">\n    <header class=\"topbar-surface\">\n      <label class=\"search-shell\" aria-label=\"Search workspace\">\n        <mat-icon>search</mat-icon>\n        <input\n          #searchInput\n          type=\"search\"\n          [value]=\"searchQuery()\"\n          (input)=\"updateSearch(searchInput.value)\"\n          placeholder=\"Search projects...\"\n        />\n      </label>\n\n      <div class=\"topbar-actions\">\n        <button\n          mat-icon-button\n          class=\"round-action\"\n          type=\"button\"\n          [matBadge]=\"notificationCount\"\n          matBadgeColor=\"primary\"\n          matBadgeSize=\"small\"\n          matBadgeOverlap=\"false\"\n          aria-label=\"Notifications\"\n          matTooltip=\"Notifications\"\n        >\n          <mat-icon>notifications</mat-icon>\n        </button>\n\n        <button\n          mat-icon-button\n          class=\"theme-button\"\n          type=\"button\"\n          (click)=\"toggleTheme()\"\n          [matTooltip]=\"theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'\"\n          aria-label=\"Switch theme\"\n        >\n          <mat-icon>{{ theme() === 'dark' ? 'dark_mode' : 'light_mode' }}</mat-icon>\n        </button>\n\n        <button\n          mat-icon-button\n          class=\"profile-button\"\n          [matMenuTriggerFor]=\"profileMenu\"\n          type=\"button\"\n          aria-label=\"Open profile menu\"\n        >\n          <span class=\"profile-avatar\" aria-hidden=\"true\">\n            {{ userName.charAt(0) }}{{ userName.split(' ')[1]?.charAt(0) ?? '' }}\n          </span>\n        </button>\n\n        <mat-menu #profileMenu=\"matMenu\" xPosition=\"before\" class=\"profile-menu-panel\">\n          <div class=\"profile-menu-header\">\n            <div class=\"profile-menu-avatar\" aria-hidden=\"true\">\n              {{ userName.charAt(0) }}{{ userName.split(' ')[1]?.charAt(0) ?? '' }}\n            </div>\n            <div class=\"profile-menu-copy\">\n              <div class=\"profile-menu-name\">{{ userName }}</div>\n              <div class=\"profile-menu-role\">{{ userRole }}</div>\n            </div>\n          </div>\n\n          <mat-divider></mat-divider>\n\n          <button mat-menu-item type=\"button\">\n            <mat-icon>person</mat-icon>\n            <span>Profile</span>\n          </button>\n          <button mat-menu-item type=\"button\">\n            <mat-icon>settings</mat-icon>\n            <span>Account Settings</span>\n          </button>\n          <button mat-menu-item type=\"button\">\n            <mat-icon>tune</mat-icon>\n            <span>Preferences</span>\n          </button>\n          <mat-divider></mat-divider>\n          <button mat-menu-item type=\"button\" (click)=\"signOut()\">\n            <mat-icon>logout</mat-icon>\n            <span>Logout</span>\n          </button>\n        </mat-menu>\n      </div>\n    </header>\n\n    <mat-sidenav-container class=\"workspace-shell\" autosize>\n      <mat-sidenav\n        class=\"sidebar-surface\"\n        [class.collapsed]=\"compactNavigation()\"\n        [mode]=\"drawerMode()\"\n        [opened]=\"drawerOpened()\"\n        [style.width]=\"shellWidth()\"\n        (closedStart)=\"mobileDrawerOpen.set(false)\"\n      >\n        <div class=\"sidebar-inner\">\n          <div class=\"sidebar-logo-area\">\n            <button\n              type=\"button\"\n              class=\"sidebar-brand\"\n              [matTooltip]=\"drawerToggleLabel()\"\n              aria-label=\"Toggle navigation drawer\"\n              (click)=\"toggleDrawer()\"\n            >\n              <span class=\"sidebar-brand-mark\" aria-hidden=\"true\">\n                <mat-icon>dashboard_customize</mat-icon>\n              </span>\n\n              @if (!compactNavigation()) {\n                <span class=\"sidebar-brand-copy\">\n                  <span class=\"brand-name\">{{ workspaceName }}</span>\n                  <span class=\"brand-subtitle\">Enterprise Workspace</span>\n                </span>\n              }\n            </button>\n\n            @if (!compactNavigation()) {\n              <div class=\"logo-divider\"></div>\n            }\n          </div>\n\n          <nav class=\"nav-section\" aria-label=\"Primary navigation\">\n            <div class=\"nav-sections\">\n              <a\n                class=\"nav-link nav-link-root\"\n                routerLink=\"/dashboard\"\n                routerLinkActive=\"is-active\"\n                [routerLinkActiveOptions]=\"{ exact: true }\"\n                (click)=\"closeDrawerOnMobile()\"\n              >\n                <mat-icon>space_dashboard</mat-icon>\n                @if (!compactNavigation()) {\n                  <span>Dashboard</span>\n                }\n              </a>\n\n              @for (group of navItems; track group.id; let groupIndex = $index) {\n                <section\n                  class=\"nav-group\"\n                  [class.expanded]=\"isGroupExpanded(group.id)\"\n                  [style.--nav-index]=\"groupIndex\"\n                >\n                  <button\n                    type=\"button\"\n                    class=\"nav-link nav-group-button\"\n                    (click)=\"toggleGroup(group.id)\"\n                  >\n                    <mat-icon>{{ group.icon }}</mat-icon>\n                    @if (!compactNavigation()) {\n                      <span>{{ group.label }}</span>\n                    }\n                    @if (!compactNavigation()) {\n                      <mat-icon class=\"nav-chevron\">expand_more</mat-icon>\n                    }\n                  </button>\n\n                  <div class=\"nav-children-viewport\">\n                    <div class=\"nav-children\">\n                      @for (child of group.children; track child.id; let childIndex = $index) {\n                        <a\n                          class=\"nav-link nav-child-link\"\n                          [style.--nav-index]=\"childIndex\"\n                          [routerLink]=\"child.route\"\n                          routerLinkActive=\"is-active\"\n                          [routerLinkActiveOptions]=\"{ exact: child.exact ?? false }\"\n                          (click)=\"closeDrawerOnMobile()\"\n                        >\n                          <mat-icon>{{ child.icon }}</mat-icon>\n                          @if (!compactNavigation()) {\n                            <span>{{ child.label }}</span>\n                          }\n                        </a>\n                      }\n                    </div>\n                  </div>\n                </section>\n              }\n            </div>\n          </nav>\n\n          <div class=\"sidebar-footer\">\n            <button mat-stroked-button class=\"logout-button\" type=\"button\" (click)=\"signOut()\">\n              <mat-icon>logout</mat-icon>\n              @if (!compactNavigation()) {\n                <span>Logout</span>\n              }\n            </button>\n          </div>\n        </div>\n      </mat-sidenav>\n\n      <mat-sidenav-content class=\"content-shell\">\n        <section class=\"content-surface\">\n          <router-outlet />\n        </section>\n      </mat-sidenav-content>\n    </mat-sidenav-container>\n  </div>\n</div>\n", styles: [":host {\n  display: block;\n  min-height: 100vh;\n}\n\n.layout-shell {\n  --shell-background:\n    radial-gradient(circle at top left, rgba(190, 18, 60, 0.08), transparent 34%),\n    radial-gradient(circle at bottom right, rgba(120, 113, 108, 0.08), transparent 30%),\n    #f6f2f3;\n  --shell-surface: rgba(255, 255, 255, 0.98);\n  --shell-border: rgba(214, 211, 209, 0.95);\n  --shell-text: #2d2025;\n  --shell-muted: #74606b;\n  --shell-faint: #a38d95;\n  --shell-primary: #7f1d3a;\n  --shell-hover-soft: #f5e7ec;\n  --shell-active-soft: #edd5df;\n  --shell-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);\n  \n  min-height: 100vh;\n  padding: 16px;\n  background: var(--shell-background);\n  color: var(--shell-text);\n}\n\n.layout-shell.dark-theme {\n  --shell-background:\n    radial-gradient(circle at top left, rgba(190, 18, 60, 0.12), transparent 36%),\n    linear-gradient(180deg, #111111 0%, #1c1917 100%);\n  --shell-surface: rgba(28, 25, 23, 0.98);\n  --shell-border: rgba(245, 245, 244, 0.12);\n  --shell-text: #fafaf9;\n  --shell-muted: #d6d3d1;\n  --shell-faint: #a8a29e;\n  --shell-primary: #fb7185;\n  --shell-hover-soft: rgba(255, 228, 230, 0.08);\n  --shell-active-soft: rgba(251, 113, 133, 0.2);\n  --shell-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);\n}\n\n.shell-frame {\n  display: grid;\n  grid-template-rows: auto minmax(0, 1fr);\n  gap: 16px;\n  min-height: calc(100vh - 32px);\n}\n\n/* --- Topbar --- */\n.topbar-surface {\n  display: grid;\n  grid-template-columns: minmax(0, 420px) 1fr auto;\n  align-items: center;\n  gap: 16px;\n  min-height: 72px;\n  padding: 0 32px;\n  border: 1px solid var(--shell-border);\n  border-radius: 22px;\n  background: var(--shell-surface);\n  box-shadow: var(--shell-shadow);\n}\n\n.search-shell {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  height: 48px;\n  max-width: 420px;\n  padding: 0 16px;\n  border-radius: 18px;\n  background: #f5f5f4;\n  color: var(--shell-faint);\n}\n\n.search-shell:hover,\n.search-shell:focus-within {\n  background: #fff;\n  box-shadow: var(--shell-shadow);\n}\n\n.search-shell mat-icon { color: var(--shell-faint); }\n.search-shell input {\n  width: 100%;\n  border: 0;\n  background: transparent;\n  color: var(--shell-text);\n  outline: none;\n}\n\n.topbar-actions {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  justify-self: end;\n  margin-left: auto;\n}\n\n.round-action,\n.theme-button,\n.profile-button {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 40px;\n  height: 40px;\n  padding: 0;\n  border-radius: 999px;\n  background: #f5f5f4;\n  color: var(--shell-primary);\n  border: none;\n  cursor: pointer;\n}\n\n.round-action:hover,\n.theme-button:hover,\n.profile-button:hover {\n  background: var(--shell-hover-soft);\n}\n\n.profile-avatar {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 100%;\n  height: 100%;\n  border-radius: 999px;\n  background: linear-gradient(135deg, #7f1d3a 0%, #be123c 100%);\n  color: #fff;\n  font-size: 0.78rem;\n  font-weight: 800;\n}\n\n/* --- Sidebar --- */\n.workspace-shell {\n  min-height: 0;\n  height: calc(100vh - 32px - 72px);\n  background: transparent;\n}\n\n.sidebar-surface {\n  border: 1px solid var(--shell-border);\n  border-radius: 24px;\n  background: var(--shell-surface);\n  box-shadow: var(--shell-shadow);\n  overflow-x: hidden;\n}\n\n.sidebar-inner {\n  display: flex;\n  flex-direction: column;\n  height: 100%;\n  padding: 18px 14px 14px;\n}\n\n.sidebar-logo-area {\n  display: grid;\n  gap: 10px;\n  min-height: 90px;\n  padding: 6px 6px 14px;\n}\n\n.logo-divider {\n  height: 1px;\n  background: var(--shell-border);\n}\n\n.sidebar-brand {\n  display: grid;\n  grid-template-columns: auto 1fr;\n  align-items: center;\n  gap: 12px;\n  width: 100%;\n  min-height: 56px;\n  padding: 0;\n  border-radius: 18px;\n  text-align: left;\n  background: transparent;\n  border: none;\n  cursor: pointer;\n}\n\n.sidebar-brand-mark {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 56px;\n  height: 56px;\n  border-radius: 18px;\n  background: linear-gradient(135deg, #7f1d3a 0%, #be123c 100%);\n  color: #fff;\n}\n\n.sidebar-brand-copy {\n  display: flex;\n  flex-direction: column;\n}\n.brand-name { font-weight: 800; font-size: 0.98rem; }\n.brand-subtitle { color: var(--shell-muted); font-size: 0.78rem; }\n\n/* --- Navigation --- */\n.nav-section {\n  display: flex;\n  flex: 1;\n  flex-direction: column;\n  overflow-y: auto;\n}\n\n.nav-group {\n  padding-top: 16px;\n  border-top: 1px solid rgba(214, 211, 209, 0.75);\n}\n.nav-group:first-child { padding-top: 0; border-top: 0; }\n\n.nav-link {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  min-height: 42px;\n  padding: 0 14px;\n  margin-bottom: 4px;\n  border-radius: 14px;\n  color: var(--shell-muted);\n  font-size: 0.875rem;\n  font-weight: 500;\n  text-decoration: none;\n  border: none;\n  cursor: pointer;\n}\n\n.nav-link:hover {\n  background: var(--shell-hover-soft);\n  color: var(--shell-primary);\n}\n\n.nav-link.is-active {\n  background: var(--shell-active-soft);\n  color: var(--shell-primary);\n}\n\n.nav-link mat-icon {\n  width: 20px;\n  height: 20px;\n  font-size: 20px;\n}\n\n.nav-link.is-active mat-icon,\n.nav-link:hover mat-icon {\n  color: var(--shell-primary);\n}\n\n.nav-group-button {\n  width: 100%;\n  background: transparent;\n  font-weight: 600;\n}\n\n.nav-chevron { margin-left: auto; }\n.nav-group.expanded .nav-chevron { transform: rotate(180deg); }\n\n.nav-children-viewport {\n  display: none; /* Instant hide */\n}\n.nav-group.expanded .nav-children-viewport {\n  display: block; /* Instant show */\n}\n\n.nav-children {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  padding: 4px 0 8px 12px;\n}\n\n/* --- Collapsed Sidebar Fixes --- */\n.sidebar-surface.collapsed .sidebar-inner {\n  padding: 18px 5px 18px; /* Reduce horizontal padding so the logo fits */\n}\n\n/* Hide all text completely when collapsed */\n.sidebar-surface.collapsed .sidebar-brand-copy,\n.sidebar-surface.collapsed .nav-link span,\n.sidebar-surface.collapsed .logout-button span {\n  display: none;\n}\n\n/* Center the Brand Logo */\n.sidebar-surface.collapsed .sidebar-brand {\n  display: flex;\n  justify-content: center;\n  padding: 0;\n}\n\n.sidebar-surface.collapsed .sidebar-brand-mark {\n  /* Scale the logo down slightly to fit the collapsed width */\n  width: 46px;\n  height: 46px;\n  min-width: 46px;\n}\n\n/* Center Nav Links */\n.sidebar-surface.collapsed .nav-link {\n  justify-content: center;\n  padding: 0;\n  gap: 0;\n}\n\n.sidebar-surface.collapsed .nav-chevron {\n  display: none;\n}\n\n.sidebar-surface.collapsed .nav-children {\n  padding-left: 0; \n}\n\n/* Center Logout Button */\n.sidebar-surface.collapsed .logout-button {\n  justify-content: center;\n  padding: 0;\n}\n\n.sidebar-surface.collapsed .logout-button mat-icon {\n  margin: 0; /* Remove the margin that was pushing it off-center */\n}\n\n/* --- Footer --- */\n.sidebar-footer {\n  margin-top: auto;\n  padding-top: 16px;\n}\n\n.logout-button {\n  display: flex;\n  align-items: center;\n  width: 100%;\n  min-height: 42px;\n  padding: 0 16px;\n  border-radius: 16px;\n  border: 1px solid var(--shell-border);\n  background: #f5f5f4;\n  color: var(--shell-muted);\n  cursor: pointer;\n}\n\n.logout-button:hover {\n  background: #fff7ed;\n  color: var(--shell-primary);\n}\n.logout-button mat-icon { margin-right: 10px; }\n\n/* --- Workspace --- */\n.content-surface {\n  display: flex;\n  flex-direction: column;\n  min-height: 100%;\n  padding: 24px;\n  border: 1px solid var(--shell-border);\n  border-radius: 24px;\n  background: var(--shell-surface);\n  box-shadow: var(--shell-shadow);\n  overflow: hidden;\n}\n\n.content-surface > router-outlet { display: block; }\n\n/* --- Overrides --- */\n::ng-deep .mat-badge-content {\n  background-color: #7f1d3a !important;\n  color: white !important;\n  font-family: inherit !important;\n  font-weight: 700 !important;\n  font-size: 9px !important;\n}\n\n::ng-deep .profile-menu-panel.mat-mdc-menu-panel {\n  border-radius: 18px !important;\n  border: 1px solid var(--shell-border) !important;\n  padding: 8px !important;\n  box-shadow: var(--shell-shadow) !important;\n}\n\n::ng-deep .profile-menu-panel .mat-mdc-menu-content { padding: 0 !important; }\n::ng-deep .profile-menu-panel .mat-mdc-menu-item {\n  border-radius: 12px !important;\n  min-height: 44px !important;\n  color: var(--shell-text) !important;\n}\n\n.profile-menu-header {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 8px 12px 10px;\n}\n.profile-menu-avatar {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 52px;\n  height: 52px;\n  border-radius: 18px;\n  background: linear-gradient(135deg, #7f1d3a 0%, #be123c 100%);\n  color: #fff;\n  font-weight: 800;\n}\n.profile-menu-copy { display: grid; gap: 2px; }\n.profile-menu-name { font-weight: 800; }\n.profile-menu-role { color: var(--shell-muted); font-size: 0.75rem; }\n\n/* --- Responsive --- */\n@media (max-width: 1100px) {\n  .topbar-surface {\n    grid-template-columns: minmax(0, 1fr) auto;\n    padding-inline: 20px;\n  }\n  .search-shell { max-width: none; }\n}\n\n@media (max-width: 860px) {\n  .layout-shell { padding: 12px; }\n  .shell-frame {\n    gap: 12px;\n    min-height: calc(100vh - 24px);\n  }\n  .topbar-surface {\n    grid-template-columns: 1fr;\n    gap: 10px;\n    padding-inline: 16px;\n  }\n  .topbar-actions {\n    justify-self: stretch;\n    justify-content: flex-end;\n  }\n  .content-surface { padding: 16px; }\n  .workspace-shell { height: calc(100vh - 24px - 72px); }\n}"] }]
    }], () => [], null); })();
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassDebugInfo(AppLayoutComponent, { className: "AppLayoutComponent", filePath: "src/app/layouts/app-layout.component.ts", lineNumber: 61 }); })();
