-- Testing only: makes every order_items insert fail
CREATE OR REPLACE FUNCTION fail_item() RETURNS trigger LANGUAGE plpgsql AS
$$ BEGIN RAISE EXCEPTION 'Simulated database failure'; END $$;
CREATE TRIGGER fail_item_trigger BEFORE INSERT ON order_items
  FOR EACH ROW EXECUTE FUNCTION fail_item();
