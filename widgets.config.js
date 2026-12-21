export default {
  // Lists the states of a collection above its items; each one opens its own page
  'view-catalog-items-start': [
    {
      id: 'States',
      condition: ({ data }) => Boolean(data?.isCollection && data.getApiItemsLink())
    }
  ]
};
