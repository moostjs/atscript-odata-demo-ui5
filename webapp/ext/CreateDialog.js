// A dialog over a new row. The row exists at once, but only on the page: a transient context in an update group of
// its own, which the dialog's fields are bound to. Create sends it; the service's refusals, a required field left
// empty among them, come back as the model's messages on the fields they are about, and the dialog stays open.
// Cancel drops the row. The dialog's messages go when it closes or sends again; the page's other messages stay.
sap.ui.define(["sap/ui/core/Messaging"], (Messaging) => {
  "use strict";

  const GROUP = "create";

  /** The messages about the row at `path` and its fields. */
  const messagesOf = (path) =>
    Messaging.getMessageModel()
      .getData()
      .filter((message) => message.getTargets().some((target) => target.startsWith(path)));

  /** Whether a message is about the entity set `path` or has no target, as the service's "Multiple errors occurred". */
  const isAboutSet = (message, path) => message.getTargets().every((target) => !target || target.startsWith(path));

  /**
   * Opens the fragment `fragment` over a new row of the entity set `path` (such as "/Coffees") with `data`, on the
   * page of `api` (Fiori elements' ExtensionAPI). `controller` adds the fragment's own handlers. Resolves with the
   * row's context once the service has created it, or with undefined when cancelled.
   */
  return async function open(api, { path, fragment, data, controller }) {
    const model = api.getModel();
    const context = model.bindList(path, undefined, [], [], { $$updateGroupId: GROUP }).create(data, true);
    const transientPath = context.getPath();
    let sent = []; // the messages the last Create brought: those about the row, and the service's summary of them
    const removeMessages = () => Messaging.removeMessages([...sent, ...messagesOf(transientPath)]);
    let done;
    const result = new Promise((resolve) => (done = resolve));
    const close = (created) => {
      removeMessages();
      dialog.close();
      dialog.destroy();
      done(created);
    };
    const cancel = () => {
      context.delete().catch(() => {}); // a transient row: nothing is sent
      close();
    };
    context.created().then(() => close(context), () => {}); // the service has it, or it was dropped
    const dialog = await api.loadFragment({
      id: fragment.split(".").pop(),
      name: fragment,
      initialBindingContext: context,
      controller: {
        ...controller,
        async onCreate() {
          removeMessages();
          const before = new Set(Messaging.getMessageModel().getData());
          dialog.setBusy(true);
          try {
            await model.submitBatch(GROUP);
          } finally {
            dialog.setBusy(false); // also when the service was not reached: Create can be pressed again
          }
          sent = Messaging.getMessageModel()
            .getData()
            .filter((message) => !before.has(message) && isAboutSet(message, path));
        },
        onCancel: cancel,
      },
    });
    Messaging.registerObject(dialog, true); // a value that does not parse shows on its field too
    dialog.setEscapeHandler(({ resolve }) => {
      cancel();
      resolve();
    });
    dialog.open();
    return result;
  };
});
