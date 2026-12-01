import React from "react";
import { Bar, FlexBox, FlexBoxDirection } from "@ui5/webcomponents-react";
import DatabaseMenu from "../common/DataBaseMenu";
import NotificationBell from "../common/NotificationPanel";
import { PermissionBtn } from "../common/PermissionButton";

const AppToolbar = ({ onOpenUserMessages, onOpenActivityReport }) => {
  return (
    <Bar
      design="Header"
      startContent={null}
      endContent={
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <FlexBox direction={FlexBoxDirection.Row}>
            {Notification.permission !== "granted" && (
              <PermissionBtn />
            )}
            <NotificationBell />
          </FlexBox>

          <DatabaseMenu
            onOpenUserMessages={onOpenUserMessages}
            onOpenActivityReport={onOpenActivityReport}
          />
        </div>
      }
    />
  );
};

export default AppToolbar;
