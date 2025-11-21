import React from "react";
import { Bar, FlexBox, FlexBoxDirection } from "@ui5/webcomponents-react"; //  import correcto
import DatabaseMenu from "../common/DataBaseMenu";
import NotificationBell from "../common/NotificationPanel"; //  usa el nuevo componente funcional
import { PermissionBtn } from "../common/PermissionButton";

const AppToolbar = ({ onSelectMondongo, onSelectCosmos, activeDB }) => {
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
            onSelectMondongo={onSelectMondongo}
            onSelectCosmos={onSelectCosmos}
            activeDB={activeDB}
          />
        </div>
      }
    />
  );
};

export default AppToolbar;
