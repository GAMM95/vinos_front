import { INavData } from '@coreui/angular';
import { Rol } from '../../models/enum/rol';

export interface NavItem extends Omit<INavData, 'children'> {
  roles?: Rol[];
  children?: NavItem[];
}
