import { InjectionToken, ModelSignal, Signal } from '@angular/core';

/** Value that identifies a tab and its panel. */
export type FxTabValue = string | number;

/** What `fx-tab`, `fx-tablist` and `fx-tabpanel` need from their `fx-tabs` root. */
export interface FxTabsContext {
  readonly value: ModelSignal<FxTabValue | undefined>;
  readonly selectOnFocus: Signal<boolean>;
  select(value: FxTabValue): void;
  tabId(value: FxTabValue): string;
  panelId(value: FxTabValue): string;
}

export const FX_TABS = new InjectionToken<FxTabsContext>('FX_TABS');

/** What `fx-tab` needs from its `fx-tablist`: which tab is the roving tab stop. */
export interface FxTablistContext {
  readonly stop: Signal<FxTabValue | undefined>;
}

/** Marks the nearest `fx-tabpanel`, so lazy content can tell which panel it belongs to (nested tabs). */
export const FX_TABPANEL = new InjectionToken<object>('FX_TABPANEL');

export const FX_TABLIST = new InjectionToken<FxTablistContext>('FX_TABLIST');
