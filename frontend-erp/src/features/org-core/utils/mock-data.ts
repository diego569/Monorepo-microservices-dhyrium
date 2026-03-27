import type { ErpUser, MembershipsByUnit, OrganizationalUnit } from "@/features/org-core/types"

const nextMonthDate = (() => {
  const date = new Date()
  date.setMonth(date.getMonth() + 1)
  date.setDate(15)
  date.setHours(0, 0, 0, 0)
  return date.toISOString()
})()

export const sampleOrgTree: OrganizationalUnit = {
  id: "u-gerencia-general",
  name: "Gerencia General",
  type: "GERENCIA",
  parentId: null,
  children: [
    {
      id: "u-oficina-proyectos",
      name: "Oficina de Proyectos",
      type: "OFICINA",
      parentId: "u-gerencia-general",
      children: [
        {
          id: "u-grupo-desarrollo",
          name: "Grupo de Desarrollo",
          type: "GRUPO",
          parentId: "u-oficina-proyectos",
          children: [],
        },
      ],
    },
    {
      id: "u-oficina-talento",
      name: "Oficina de Talento",
      type: "OFICINA",
      parentId: "u-gerencia-general",
      children: [],
    },
  ],
}

export const sampleMembershipsByUnit: MembershipsByUnit = {
  "u-gerencia-general": [
    {
      id: "m-1",
      userId: 1001,
      unitId: "u-gerencia-general",
      role: "GERENTE",
      startDate: new Date("2025-01-01").toISOString(),
      endDate: null,
      isActive: true,
      isPrimary: true,
      userName: "Ing. Jheoryinho",
    },
  ],
  "u-oficina-proyectos": [
    {
      id: "m-2",
      userId: 1001,
      unitId: "u-oficina-proyectos",
      role: "GERENTE",
      startDate: new Date("2025-04-01").toISOString(),
      endDate: null,
      isActive: true,
      isPrimary: false,
      userName: "Ing. Jheoryinho",
    },
    {
      id: "m-3",
      userId: 1004,
      unitId: "u-oficina-proyectos",
      role: "ESPECIALISTA",
      startDate: new Date("2025-09-01").toISOString(),
      endDate: nextMonthDate,
      isActive: true,
      isPrimary: true,
      userName: "Sofia Rojas",
    },
  ],
  "u-grupo-desarrollo": [
    {
      id: "m-4",
      userId: 1005,
      unitId: "u-grupo-desarrollo",
      role: "ESPECIALISTA",
      startDate: new Date("2025-10-01").toISOString(),
      endDate: null,
      isActive: true,
      isPrimary: true,
      userName: "Luis Torres",
    },
    {
      id: "m-5",
      userId: 1002,
      unitId: "u-grupo-desarrollo",
      role: "APOYO",
      startDate: new Date("2025-11-01").toISOString(),
      endDate: new Date("2026-03-31").toISOString(),
      isActive: true,
      isPrimary: false,
      userName: "Ana Veliz",
    },
  ],
  "u-oficina-talento": [
    {
      id: "m-6",
      userId: 1003,
      unitId: "u-oficina-talento",
      role: "GERENTE",
      startDate: new Date("2025-03-15").toISOString(),
      endDate: null,
      isActive: true,
      isPrimary: true,
      userName: "Mariana Quispe",
    },
  ],
}

export const sampleErpUsers: ErpUser[] = [
  {
    id: 1001,
    status: true,
    userType: "REGULAR",
    email: "jheoryinho@siget.gob.pe",
    profile: {
      firstName: "Jheoryinho",
      lastName: "Torres",
    },
    offices: [
      { isOfficeManager: true, office: { id: 1, name: "Gerencia General" } },
      { isOfficeManager: true, office: { id: 2, name: "Oficina de Proyectos" } },
    ],
  },
  {
    id: 1002,
    status: true,
    userType: "INTERINO",
    email: "ana.veliz@siget.gob.pe",
    profile: {
      firstName: "Ana",
      lastName: "Veliz",
    },
    offices: [{ isOfficeManager: false, office: { id: 3, name: "Grupo de Desarrollo" } }],
  },
  {
    id: 1003,
    status: true,
    userType: "REGULAR",
    email: "mariana.quispe@siget.gob.pe",
    profile: {
      firstName: "Mariana",
      lastName: "Quispe",
    },
    offices: [{ isOfficeManager: true, office: { id: 4, name: "Oficina de Talento" } }],
  },
  {
    id: 1004,
    status: true,
    userType: "REMOTO",
    email: "sofia.rojas@siget.gob.pe",
    profile: {
      firstName: "Sofia",
      lastName: "Rojas",
    },
    offices: [{ isOfficeManager: false, office: { id: 2, name: "Oficina de Proyectos" } }],
  },
  {
    id: 1005,
    status: true,
    userType: "REGULAR",
    email: "luis.torres@siget.gob.pe",
    profile: {
      firstName: "Luis",
      lastName: "Torres",
    },
    offices: [{ isOfficeManager: false, office: { id: 3, name: "Grupo de Desarrollo" } }],
  },
]
