// A dialog over a new row. The row exists at once, but only on the page: a transient context in an update group of
// its own, which the dialog's fields are bound to. Create sends it; the service's refusals come back as the model's
// messages on the fields they are about, and the dialog stays open. Cancel drops the row.
sap.ui.define(["sap/ui/core/Messaging", "sap/ui/core/message/Message", "sap/ui/core/message/MessageType"], (
  Messaging,
  Message,
  MessageType,
) => {
  "use strict";

  const GROUP = "create";

  /** The messages about the row at `path` and its fields. */
  const messagesOf = (path) =>
    Messaging.getMessageModel()
      .getData()
      .filter((message) => message.getTargets().some((target) => target.startsWith(path)));

  /** A field's binding: its selected key (Select, ComboBox) or its value. */
  const bindingOf = (control) => control.getBinding?.("selectedKey") ?? control.getBinding?.("value");
  const isEmpty = (control) => !(control.getBinding("selectedKey") ? control.getSelectedKey() : control.getValue());

  /** A required field left empty gets a message on it, as a refusal would. Returns whether all are filled. */
  async function checkRequired(dialog, context, api) {
    const i18n = await api.getModel("i18n").getResourceBundle();
    const missing = dialog
      .findAggregatedObjects(true, (control) => control.getRequired?.() && bindingOf(control) && isEmpty(control))
      .map((control) => new Message({
        message: i18n.getText("required"),
        type: MessageType.Error,
        target: `${context.getPath()}/${bindingOf(control).getPath()}`,
        processor: context.getModel(),
      }));
    Messaging.addMessages(missing);
    return missing.length === 0;
  }

  /**
   * Opens the fragment `fragment` over a new row of the entity set `path` (such as "/Coffees") with `data`, on the
   * page of `api` (Fiori elements' ExtensionAPI). `controller` adds the fragment's own handlers. Resolves with the
   * row's context once the service has created it, or with undefined when cancelled.
   */
  return async function open(api, { path, fragment, data, controller }) {
    const model = api.getModel();
    const context = model.bindList(path, undefined, [], [], { $$updateGroupId: GROUP }).create(data, true);
    const transientPath = context.getPath();
    let done;
    const result = new Promise((resolve) => (done = resolve));
    const close = (created) => {
      Messaging.removeMessages(messagesOf(transientPath));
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
          Messaging.removeMessages(messagesOf(transientPath));
          if (!(await checkRequired(dialog, context, api))) return;
          dialog.setBusy(true);
          await model.submitBatch(GROUP);
          dialog.setBusy(false);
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
