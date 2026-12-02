import { describe, expect, it, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { render } from "../../../test/render";
import type { SidebarProjectSnapshot } from "../../sidebarProjectGrouping";
import { useUiStateStore } from "../../uiStateStore";
import { ProjectOrderList } from "./ProjectOrderList";

const state = vi.hoisted(() => ({
  groups: [] as SidebarProjectSnapshot[],
  environmentIds: [] as string[],
}));

vi.mock(import("../../hooks/useProjectGroupUpdate"), async (original) => ({
  ...(await original()),
  useProjectPin: () => ({
    canPinProjectGroup: () => true,
    setProjectGroupPinned: vi.fn(),
    toggleProjectGroupPin: vi.fn(),
  }),
}));

vi.mock(import("../../hooks/useSidebarProjectGroups"), () => ({
  useSidebarProjectGroups: () => state.groups,
}));
vi.mock(import("../../state/entities"), async (original) => ({
  ...(await original()),
  useProjects: () => [],
}));
vi.mock(import("./SettingsScopeContext"), async (original) => ({
  ...(await original()),
  useSettingsScope: () =>
    ({ selectScope: vi.fn(), scope: { environmentIds: state.environmentIds } }) as never,
}));
vi.mock(import("../ProjectFavicon"), () => ({ ProjectFavicon: () => <span /> }));

function group(
  name: string,
  memberKeys: readonly string[],
  pinned = false,
  environments: readonly string[] = [],
  archivedEnvironments: readonly string[] = [],
) {
  return {
    projectKey: name,
    displayName: name,
    workspaceRoot: `/code/${name}`,
    pinned,
    archived: false,
    memberProjects: memberKeys.map((physicalProjectKey, index) => {
      const environmentId = environments[index] ?? "local";
      return {
        physicalProjectKey,
        environmentId,
        workspaceRoot: `/code/${physicalProjectKey}`,
        archivedAt: archivedEnvironments.includes(environmentId)
          ? "2026-12-02T00:00:00.000Z"
          : null,
      };
    }),
  } as unknown as SidebarProjectSnapshot;
}

function setup(groups: SidebarProjectSnapshot[], environmentIds: readonly string[] = []) {
  state.groups = groups;
  state.environmentIds = [...environmentIds];
  useUiStateStore.setState({ projectOrder: [] });
}

async function moveDown(name: string) {
  const handle = page.getByRole("button", { name: new RegExp(`^Reorder ${name},`) });
  await expect.element(handle).toBeVisible();
  handle.element().focus();
  await userEvent.keyboard(" ");
  await expect.element(handle).toHaveAttribute("aria-pressed", "true");
  await userEvent.keyboard("{ArrowDown}");
  await userEvent.keyboard(" ");
  await expect.element(handle).not.toHaveAttribute("aria-pressed", "true");
}

describe("ProjectOrderList", () => {
  it("saves a dragged project's checkouts together", async () => {
    setup([group("alpha", ["a-local", "a-remote"]), group("beta", ["b"]), group("gamma", ["g"])]);
    await using _screen = await render(<ProjectOrderList />);

    await moveDown("alpha");

    expect(useUiStateStore.getState().projectOrder).toEqual(["b", "a-local", "a-remote", "g"]);
  });

  it("reorders projects below the pinned divider", async () => {
    setup([group("pinned", ["p"], true), group("alpha", ["a"]), group("beta", ["b"])]);
    await using _screen = await render(<ProjectOrderList />);

    await moveDown("alpha");

    expect(useUiStateStore.getState().projectOrder).toEqual(["p", "b", "a"]);
  });

  it("leaves the order alone when a drop crosses the pinned line", async () => {
    setup([group("pinned", ["p"], true), group("beta", ["b"])]);
    await using _screen = await render(<ProjectOrderList />);

    await moveDown("pinned");

    expect(useUiStateStore.getState().projectOrder).toEqual([]);
  });

  it("lists only the projects on the scoped environment", async () => {
    setup([group("alpha", ["a"], false, ["air"]), group("beta", ["b"], false, ["mac"])], ["air"]);
    await using _screen = await render(<ProjectOrderList />);

    await expect.element(page.getByRole("button", { name: /^Reorder alpha,/ })).toBeInTheDocument();
    await expect
      .element(page.getByRole("button", { name: /^Reorder beta,/ }))
      .not.toBeInTheDocument();
  });

  it("shows the scoped environment's own copy, not the local one", async () => {
    setup([group("alpha", ["a-local", "a-air"], false, ["local", "air"])], ["air"]);
    await using _screen = await render(<ProjectOrderList />);

    await expect.element(page.getByText("/code/a-air")).toBeVisible();
    await expect.element(page.getByText("/code/a-local")).not.toBeInTheDocument();
  });

  it("hides a project archived on the scoped environment", async () => {
    const archivedOnAir = group("gamma", ["g-air"], false, ["air"], ["air"]);
    setup([archivedOnAir], ["air"]);
    await using _screen = await render(<ProjectOrderList />);

    await expect
      .element(page.getByRole("button", { name: /^Reorder gamma,/ }))
      .not.toBeInTheDocument();
  });
});
