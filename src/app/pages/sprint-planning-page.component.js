import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import * as i0 from "@angular/core";
import * as i1 from "@angular/material/card";
import * as i2 from "@angular/material/divider";
export class SprintPlanningPageComponent {
    breadcrumb = 'Ceremonies / Sprint Planning';
    title = 'Sprint Planning';
    description = 'A focused planning page for capacity, scope, and sprint commitment.';
    emptyState = 'This page will later host sprint setup, backlog selection, and planning controls.';
    static ɵfac = function SprintPlanningPageComponent_Factory(__ngFactoryType__) { return new (__ngFactoryType__ || SprintPlanningPageComponent)(); };
    static ɵcmp = /*@__PURE__*/ i0.ɵɵdefineComponent({ type: SprintPlanningPageComponent, selectors: [["app-sprint-planning-page"]], decls: 16, vars: 4, consts: [[1, "page-shell"], [1, "page-card"], [1, "page-header"], [1, "breadcrumb"], [1, "description"], [1, "page-empty"], [1, "empty-panel"], [1, "empty-kicker"]], template: function SprintPlanningPageComponent_Template(rf, ctx) { if (rf & 1) {
            i0.ɵɵelementStart(0, "section", 0)(1, "mat-card", 1)(2, "div", 2)(3, "p", 3);
            i0.ɵɵtext(4);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(5, "h1");
            i0.ɵɵtext(6);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(7, "p", 4);
            i0.ɵɵtext(8);
            i0.ɵɵelementEnd()();
            i0.ɵɵelement(9, "mat-divider");
            i0.ɵɵelementStart(10, "div", 5)(11, "div", 6)(12, "span", 7);
            i0.ɵɵtext(13, "Content area");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(14, "p");
            i0.ɵɵtext(15);
            i0.ɵɵelementEnd()()()()();
        } if (rf & 2) {
            i0.ɵɵadvance(4);
            i0.ɵɵtextInterpolate(ctx.breadcrumb);
            i0.ɵɵadvance(2);
            i0.ɵɵtextInterpolate(ctx.title);
            i0.ɵɵadvance(2);
            i0.ɵɵtextInterpolate(ctx.description);
            i0.ɵɵadvance(7);
            i0.ɵɵtextInterpolate(ctx.emptyState);
        } }, dependencies: [MatCardModule, i1.MatCard, MatDividerModule, i2.MatDivider], styles: ["[_nghost-%COMP%] { display: block; min-height: 100%; }\n.page-shell[_ngcontent-%COMP%] { display: flex; min-height: 100%; }\n.page-card[_ngcontent-%COMP%] {\n  width: 100%;\n  border: 1px solid var(--shell-border, var(--mat-sys-outline-variant));\n  border-radius: 24px;\n  background: var(--mat-sys-surface);\n  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.04);\n  padding: 24px;\n  transition: transform 180ms cubic-bezier(.22, 1, .36, 1), box-shadow 180ms cubic-bezier(.22, 1, .36, 1);\n}\n.page-card[_ngcontent-%COMP%]:hover { transform: translateY(-2px); box-shadow: 0 16px 34px rgba(0, 0, 0, 0.06); }\n.page-header[_ngcontent-%COMP%] { display: grid; gap: 8px; max-width: 48rem; }\n.breadcrumb[_ngcontent-%COMP%], .empty-kicker[_ngcontent-%COMP%] {\n  margin: 0;\n  color: var(--shell-muted, var(--mat-sys-on-surface-variant));\n  font-size: 0.72rem;\n  font-weight: 800;\n  letter-spacing: 0.12em;\n  text-transform: uppercase;\n}\n.page-header[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%] { margin: 0; font-size: clamp(1.5rem, 2.4vw, 2.1rem); line-height: 1.08; letter-spacing: -0.03em; }\n.description[_ngcontent-%COMP%] { margin: 0; color: var(--shell-muted, var(--mat-sys-on-surface-variant)); line-height: 1.65; }\n.page-empty[_ngcontent-%COMP%] { padding-top: 24px; }\n.empty-panel[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  min-height: 240px;\n  padding: 24px;\n  text-align: center;\n  border: 1px dashed var(--shell-border, var(--mat-sys-outline-variant));\n  border-radius: 20px;\n  background: color-mix(in srgb, var(--mat-sys-surface-container-low) 78%, transparent);\n}\n.empty-panel[_ngcontent-%COMP%]   p[_ngcontent-%COMP%] { margin: 10px 0 0; color: var(--shell-muted, var(--mat-sys-on-surface-variant)); }"] });
}
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassMetadata(SprintPlanningPageComponent, [{
        type: Component,
        args: [{ selector: 'app-sprint-planning-page', standalone: true, imports: [MatCardModule, MatDividerModule], changeDetection: ChangeDetectionStrategy.OnPush, template: "<section class=\"page-shell\">\n  <mat-card class=\"page-card\">\n    <div class=\"page-header\">\n      <p class=\"breadcrumb\">{{ breadcrumb }}</p>\n      <h1>{{ title }}</h1>\n      <p class=\"description\">{{ description }}</p>\n    </div>\n\n    <mat-divider></mat-divider>\n\n    <div class=\"page-empty\">\n      <div class=\"empty-panel\">\n        <span class=\"empty-kicker\">Content area</span>\n        <p>{{ emptyState }}</p>\n      </div>\n    </div>\n  </mat-card>\n</section>\n", styles: [":host { display: block; min-height: 100%; }\n.page-shell { display: flex; min-height: 100%; }\n.page-card {\n  width: 100%;\n  border: 1px solid var(--shell-border, var(--mat-sys-outline-variant));\n  border-radius: 24px;\n  background: var(--mat-sys-surface);\n  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.04);\n  padding: 24px;\n  transition: transform 180ms cubic-bezier(.22, 1, .36, 1), box-shadow 180ms cubic-bezier(.22, 1, .36, 1);\n}\n.page-card:hover { transform: translateY(-2px); box-shadow: 0 16px 34px rgba(0, 0, 0, 0.06); }\n.page-header { display: grid; gap: 8px; max-width: 48rem; }\n.breadcrumb, .empty-kicker {\n  margin: 0;\n  color: var(--shell-muted, var(--mat-sys-on-surface-variant));\n  font-size: 0.72rem;\n  font-weight: 800;\n  letter-spacing: 0.12em;\n  text-transform: uppercase;\n}\n.page-header h1 { margin: 0; font-size: clamp(1.5rem, 2.4vw, 2.1rem); line-height: 1.08; letter-spacing: -0.03em; }\n.description { margin: 0; color: var(--shell-muted, var(--mat-sys-on-surface-variant)); line-height: 1.65; }\n.page-empty { padding-top: 24px; }\n.empty-panel {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  min-height: 240px;\n  padding: 24px;\n  text-align: center;\n  border: 1px dashed var(--shell-border, var(--mat-sys-outline-variant));\n  border-radius: 20px;\n  background: color-mix(in srgb, var(--mat-sys-surface-container-low) 78%, transparent);\n}\n.empty-panel p { margin: 10px 0 0; color: var(--shell-muted, var(--mat-sys-on-surface-variant)); }\n"] }]
    }], null, null); })();
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassDebugInfo(SprintPlanningPageComponent, { className: "SprintPlanningPageComponent", filePath: "src/app/pages/sprint-planning-page.component.ts", lineNumber: 14 }); })();
